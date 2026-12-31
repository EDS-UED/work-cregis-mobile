import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { StackNavigationProp } from '@react-navigation/stack';

import type { HomeStackParamList } from '@/navigation/types';
import { resolveHomeTodoApprovalActionResult } from '@/scenes/home/homeTodoApproval';
import { buildHomeTodoInitiatorMultiSignSession } from '@/scenes/home/homeTodoMultiSignSession';
import { isHomeTodoProcessed, resolveHomeTodoSignGate } from '@/scenes/home/homeTodoSign';
import type { HomeTodoApprovalVerifyRequest } from '@/scenes/home/HomeTodoDetailSheet';
import type { HomeTodoSignRequest } from '@/scenes/home/HomeTodoDetailSheet';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';
import { deferEgSheetsHandoff } from '@/scenes/shared/deferEgSheetsHandoff';
import {
  presentCregisVerify,
  showCregisStatusCard,
  showCregisToast,
  useHomeMultiSignStore,
  useHomeStore,
  type HomeTodoItem,
} from '@/store';
import { formatTrimmedFiatAmount } from '@/utils/formatTrimmedAmount';

function formatHomeTodoQuotaUsd(value: string): string {
  const amount = Number(value.replace(/,/g, ''));
  return Number.isFinite(amount) ? formatTrimmedFiatAmount(amount) : value;
}

type ConfirmKind =
  | 'shard'
  | 'blacklist'
  | 'receiver-anomaly'
  | 'quota-team'
  | 'quota-fee'
  | 'callback-ignore'
  | null;

type UseHomeTodoActionFlowArgs = {
  navigation: StackNavigationProp<HomeStackParamList>;
  closeSheet: () => void;
  /** 单签 · 点「签名」叠 Nested 矿工费 EgSheets；地址付/自定义在矿工费壳内 Stack `pushPage`。 */
  onOpenSingleSignMinerFee?: (item: HomeTodoItem) => void;
};

export function useHomeTodoActionFlow({
  navigation,
  closeSheet,
  onOpenSingleSignMinerFee,
}: UseHomeTodoActionFlowArgs) {
  const { t } = useTranslation();
  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null);
  const [pendingItem, setPendingItem] = useState<HomeTodoItem | null>(null);
  const [pushSheetVisible, setPushSheetVisible] = useState(false);
  const receiverRiskAckIdRef = useRef<string | null>(null);
  const afterConfirmDismissRef = useRef<(() => void) | null>(null);
  const cancelHandoffRef = useRef<(() => void) | null>(null);
  useEffect(() => () => cancelHandoffRef.current?.(), []);
  const [quotaCopy, setQuotaCopy] = useState({ remainingUsd: '0', feeUsd: '0' });

  const finishTodo = useCallback(
    (item: HomeTodoItem, success: boolean) => {
      useHomeStore.getState().removeTodoItem(item.id);
      closeSheet();
      if (success) {
        showCregisStatusCard(t('home.todoActionSuccess'));
      } else {
        showCregisToast(t('home.todoAlreadyProcessed'));
      }
    },
    [closeSheet, t],
  );

  const refreshProcessed = useCallback(
    (item: HomeTodoItem) => {
      useHomeStore.getState().removeTodoItem(item.id);
      closeSheet();
      showCregisToast(t('home.todoAlreadyProcessed'));
    },
    [closeSheet, t],
  );

  const startTradePassword = useCallback(
    (item: HomeTodoItem, afterSuccess: () => void) => {
      presentCregisVerify({
        type: 'trade-password',
        validate: isCregisMockTradePassword,
        onSuccess: () => {
          const items = useHomeStore.getState().todoItems;
          const fresh = items.find((entry) => entry.id === item.id) ?? null;
          if (isHomeTodoProcessed(fresh, items)) {
            refreshProcessed(item);
            return;
          }
          afterSuccess();
        },
      });
    },
    [refreshProcessed],
  );

  const startGoogleVerify = useCallback(
    (item: HomeTodoItem) => {
      presentCregisVerify({
        type: 'google',
        validate: isCregisMockTradePassword,
        onSuccess: () => {
          finishTodo(item, true);
        },
      });
    },
    [finishTodo],
  );

  const continueSignAfterQuota = useCallback(
    (item: HomeTodoItem) => {
      const gate = resolveHomeTodoSignGate(
        { ...item, quotaCheck: 'ok' },
        { receiverRiskAcknowledged: receiverRiskAckIdRef.current === item.id },
      );
      if (gate.kind === 'verify-multi') {
        startTradePassword(item, () => {
          useHomeMultiSignStore
            .getState()
            .startInitiatorSession(buildHomeTodoInitiatorMultiSignSession(item));
          closeSheet();
          navigation.navigate('MultiSignInitiatorWait');
        });
        return;
      }
      if (onOpenSingleSignMinerFee) {
        onOpenSingleSignMinerFee(item);
        return;
      }
      startTradePassword(item, () => finishTodo(item, true));
    },
    [closeSheet, finishTodo, navigation, onOpenSingleSignMinerFee, startTradePassword],
  );

  const runSignGate = useCallback(
    (item: HomeTodoItem) => {
      const gate = resolveHomeTodoSignGate(item, {
        receiverRiskAcknowledged: receiverRiskAckIdRef.current === item.id,
      });
      setPendingItem(item);
      if (gate.kind === 'processed') {
        refreshProcessed(item);
        return;
      }
      if (gate.kind === 'shard') {
        setConfirmKind('shard');
        return;
      }
      if (gate.kind === 'blacklist') {
        setConfirmKind('blacklist');
        return;
      }
      if (gate.kind === 'receiver-anomaly') {
        setConfirmKind('receiver-anomaly');
        return;
      }
      if (gate.kind === 'balance') {
        showCregisToast(t('home.todoBalanceInsufficient'));
        return;
      }
      if (gate.kind === 'quota-team') {
        setQuotaCopy({ remainingUsd: formatHomeTodoQuotaUsd(gate.remainingUsd), feeUsd: '0' });
        setConfirmKind('quota-team');
        return;
      }
      if (gate.kind === 'quota-fee') {
        setQuotaCopy({
          remainingUsd: formatHomeTodoQuotaUsd(gate.remainingUsd),
          feeUsd: formatHomeTodoQuotaUsd(gate.feeUsd),
        });
        setConfirmKind('quota-fee');
        return;
      }
      continueSignAfterQuota(item);
    },
    [continueSignAfterQuota, refreshProcessed, t],
  );

  const requestApprovalVerify = useCallback(
    (request: HomeTodoApprovalVerifyRequest) => {
      const { item } = request;
      presentCregisVerify({
        type: 'trade-password',
        validate: isCregisMockTradePassword,
        onSuccess: () => {
          const todoItems = useHomeStore.getState().todoItems;
          const fresh = todoItems.find((entry) => entry.id === item.id) ?? null;
          const result = resolveHomeTodoApprovalActionResult(fresh, todoItems);
          finishTodo(item, result === 'success');
        },
      });
    },
    [finishTodo],
  );

  const requestSignAction = useCallback(
    (request: HomeTodoSignRequest) => {
      const { item, action } = request;
      if (cancelHandoffRef.current) {
        return;
      }
      if (action === 'reject') {
        if (isHomeTodoProcessed(item, useHomeStore.getState().todoItems)) {
          refreshProcessed(item);
          return;
        }
        startTradePassword(item, () => finishTodo(item, true));
        return;
      }
      runSignGate(item);
    },
    [finishTodo, refreshProcessed, runSignGate, startTradePassword],
  );

  const requestCallbackPush = useCallback((item: HomeTodoItem) => {
    setPendingItem(item);
    setPushSheetVisible(true);
  }, []);

  const requestCallbackIgnore = useCallback((item: HomeTodoItem) => {
    setPendingItem(item);
    setConfirmKind('callback-ignore');
  }, []);

  const dismissConfirm = useCallback(() => {
    setConfirmKind(null);
    const next = afterConfirmDismissRef.current;
    afterConfirmDismissRef.current = null;
    if (next) {
      cancelHandoffRef.current?.();
      cancelHandoffRef.current = deferEgSheetsHandoff(() => {
        cancelHandoffRef.current = null;
        next();
      });
    }
  }, []);

  /** 确认 Sheet 出场落定后再继续，避免下一层 Sheet 叠在正在收起的确认层上。 */
  const continueAfterConfirm = useCallback((next: () => void) => {
    afterConfirmDismissRef.current = next;
    setConfirmKind(null);
  }, []);

  const confirmPrimary = useCallback(() => {
    const item = pendingItem;
    setConfirmKind(null);
    if (!item) {
      return;
    }
    if (confirmKind === 'shard') {
      useHomeStore.getState().setWalletShardImported(true);
      const fresh =
        useHomeStore.getState().todoItems.find((entry) => entry.id === item.id) ?? item;
      continueAfterConfirm(() => runSignGate(fresh));
      return;
    }
    if (confirmKind === 'quota-team' || confirmKind === 'quota-fee') {
      closeSheet();
      navigation.navigate('TeamCenter');
      return;
    }
    if (confirmKind === 'callback-ignore') {
      startGoogleVerify(item);
    }
  }, [closeSheet, confirmKind, continueAfterConfirm, navigation, pendingItem, runSignGate, startGoogleVerify]);

  const confirmContinueSend = useCallback(() => {
    const item = pendingItem;
    if (!item) {
      setConfirmKind(null);
      return;
    }
    continueAfterConfirm(() => continueSignAfterQuota(item));
  }, [continueAfterConfirm, continueSignAfterQuota, pendingItem]);

  const confirmReceiverRisk = useCallback(() => {
    const item = pendingItem;
    if (!item) {
      setConfirmKind(null);
      return;
    }
    receiverRiskAckIdRef.current = item.id;
    continueAfterConfirm(() => runSignGate(item));
  }, [continueAfterConfirm, pendingItem, runSignGate]);

  const confirmSingleSignMinerFee = useCallback(
    (item: HomeTodoItem) => {
      startTradePassword(item, () => finishTodo(item, true));
    },
    [finishTodo, startTradePassword],
  );

  const confirmPush = useCallback(
    (_url: string) => {
      const item = pendingItem;
      setPushSheetVisible(false);
      if (item) {
        startGoogleVerify(item);
      }
    },
    [pendingItem, startGoogleVerify],
  );

  const resetFlow = useCallback(() => {
    receiverRiskAckIdRef.current = null;
    afterConfirmDismissRef.current = null;
    cancelHandoffRef.current?.();
    cancelHandoffRef.current = null;
    setConfirmKind(null);
    setPushSheetVisible(false);
  }, []);

  return {
    resetFlow,
    confirmKind,
    pendingItem,
    pushSheetVisible,
    quotaCopy,
    requestApprovalVerify,
    requestSignAction,
    requestCallbackPush,
    requestCallbackIgnore,
    dismissConfirm,
    confirmPrimary,
    confirmContinueSend,
    confirmReceiverRisk,
    confirmSingleSignMinerFee,
    confirmPush,
    dismissPush: () => setPushSheetVisible(false),
  };
}