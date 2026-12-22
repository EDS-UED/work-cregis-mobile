import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgAvatar } from '@/eds/button-glass';
import { EgDivider, EgSymbol } from '@/eds/home-ui';
import { egNavBarScrollContentReserve } from '@/eds/nav-bar';
import {
  EgEdsAnimaDeformSwap,
  EgSheets,
  useEgSheets,
  useEgSheetsExpandContentActive,
  type EgSheetsDetent,
} from '@/eds/sheets';
import { EgDecorButton, EgOptionButton } from '@/eds/scene-buttons';
import { EgLink } from '@/eds/link-button';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { EgDataList, EgDataListRow } from '@/eds/data-list';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import { SceneText } from '@/scenes/shared/SceneText';
import type { HomeTodoItem } from '@/store';
import { edsCryptoSymbolForCurrency } from '@/utils/edsCryptoSymbol';
import { edsPx } from '@/utils/edsTheme';
import { formatMobileDateTime } from '@/utils/formatMobileDateTime';
import { formatDisplayCryptoAmount } from '@/utils/formatTrimmedAmount';
import { maskEmail } from '@/utils/maskEmail';

import { HomeTodoApprovalProgressSection } from '@/scenes/home/detail-progress/HomeTodoApprovalProgressTimeline';
import { resolveHomeTodoDetailProgressSteps } from '@/scenes/home/detail-progress/resolveHomeTodoDetailProgressSteps';
import type { HomeTodoApprovalAction } from '@/scenes/home/homeTodoApproval';
import { TodoDetailAddressValue } from '@/scenes/home/TodoDetailAddressValue';
import { useHomeStore } from '@/store';

export type HomeTodoApprovalVerifyRequest = {
  action: HomeTodoApprovalAction;
  item: HomeTodoItem;
};

export type HomeTodoSignAction = 'sign' | 'reject';

export type HomeTodoSignRequest = {
  action: HomeTodoSignAction;
  item: HomeTodoItem;
};

type HomeTodoDetailSheetProps = {
  visible: boolean;
  item: HomeTodoItem | null;
  onDismiss: () => void;
  onNavigateToApprovalVerify?: (request: HomeTodoApprovalVerifyRequest) => void;
  onSignAction?: (request: HomeTodoSignRequest) => void;
  onCallbackPush?: (item: HomeTodoItem) => void;
  onCallbackIgnore?: (item: HomeTodoItem) => void;
};

function truncateAddress(address: string): string {
  const trimmed = address.trim();
  if (trimmed.length <= 16) return trimmed;
  return `${trimmed.slice(0, 6)}...${trimmed.slice(-6)}`;
}

function DetailFieldRow({
  label,
  children,
  onPress,
}: {
  label: string;
  children: ReactNode;
  onPress?: () => void;
}) {
  const { mode, spacing } = useEdsTheme();
  const layout = getDataListRowLayout(spacing);
  const rowGap = edsPx(spacing['spacing-3']);

  return (
    <EgDataListRow
      mode={mode}
      layout={layout}
      axis="row"
      gap={rowGap}
      accessibilityLabel={label}
      onPress={onPress}
      interactive={onPress != null}
    >
      <SceneText variant="bodyMediumStrong" style={{ flexShrink: 0 }}>
        {label}
      </SceneText>
      <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-end' }}>{children}</View>
    </EgDataListRow>
  );
}

/** Sheet 底栏单格 · 等分父级 row。 */
const TODO_SHEET_DUAL_ACTION_CELL_STYLE = {
  flex: 1,
  minWidth: 0,
} as const;

/** 格内按钮通栏（压住 EgButtonBase `alignSelf: 'flex-start'`）。 */
const TODO_SHEET_DUAL_ACTION_BUTTON_STYLE = {
  alignSelf: 'stretch',
  width: '100%',
} as const;

type TodoSheetApprovalActionsProps = {
  mode: ReturnType<typeof useEdsTheme>['mode'];
  spacing: ReturnType<typeof useEdsTheme>['spacing'];
  onApprove: () => void;
  onReject: () => void;
};

/** 双操作 · `EgSheets` `actions` 插槽（间距对齐 `db3d268` · 仅 row `gap`）。 */
function TodoSheetDualActions({
  mode,
  spacing,
  leftLabel,
  rightLabel,
  onLeft,
  onRight,
  leftTestID,
  rightTestID,
}: {
  mode: ReturnType<typeof useEdsTheme>['mode'];
  spacing: ReturnType<typeof useEdsTheme>['spacing'];
  leftLabel: string;
  rightLabel: string;
  onLeft: () => void;
  onRight: () => void;
  leftTestID: string;
  rightTestID: string;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'stretch',
        width: '100%',
        gap: edsPx(spacing['spacing-2']),
      }}
    >
      <View style={TODO_SHEET_DUAL_ACTION_CELL_STYLE}>
        <EgOptionButton
          label={leftLabel}
          mode={mode}
          size="lg"
          figmaType="primary"
          labelStyle="danger"
          onPress={onLeft}
          style={TODO_SHEET_DUAL_ACTION_BUTTON_STYLE}
          testID={leftTestID}
        />
      </View>
      <View style={TODO_SHEET_DUAL_ACTION_CELL_STYLE}>
        <EgDecorButton
          label={rightLabel}
          mode={mode}
          size="lg"
          figmaType="primary"
          onPress={onRight}
          style={TODO_SHEET_DUAL_ACTION_BUTTON_STYLE}
          testID={rightTestID}
        />
      </View>
    </View>
  );
}

function TodoSheetApprovalActions({
  mode,
  spacing,
  onApprove,
  onReject,
}: TodoSheetApprovalActionsProps) {
  const { t } = useTranslation();
  return (
    <TodoSheetDualActions
      mode={mode}
      spacing={spacing}
      leftLabel={t('home.todoSheetReject')}
      rightLabel={t('home.todoSheetApprove')}
      onLeft={onReject}
      onRight={onApprove}
      leftTestID="home-todo-sheet-reject"
      rightTestID="home-todo-sheet-approve"
    />
  );
}

type TodoSheetDetailBodyProps = {
  item: HomeTodoItem;
  sheetContentMarginTop: number;
};

/**
 * 待办详情 · Hero 固定；字段区 `EgEdsAnimaDeformSwap` + `useEgSheets().expand()`（对齐 Showcase expand 插槽）。
 */
function TodoSheetDetailBody({
  item,
  sheetContentMarginTop,
}: TodoSheetDetailBodyProps) {
  const { t } = useTranslation();
  const { mode, spacing, colors } = useEdsTheme();
  const deformActive = useEgSheetsExpandContentActive();
  const { expand } = useEgSheets();

  const { detail } = item;
  const cryptoSymbol = edsCryptoSymbolForCurrency(item.currency);
  const iconPx = edsPx(spacing['avatar-3xl']);
  const businessLabel =
    detail.businessType === 'paymentRequest'
      ? t('home.todoSheetBusinessPaymentRequest')
      : t('home.todoSheetBusinessWithdrawal');
  const remarkText = detail.remark?.trim() ? detail.remark : t('home.todoSheetRemarkEmpty');
  const memoText = detail.memo?.trim() ? detail.memo : t('home.todoSheetMemoEmpty');
  const quotaAlert = item.quotaAlert ?? 'none';
  const quotaAlertText =
    quotaAlert === 'over'
      ? t('home.todoQuotaOver')
      : quotaAlert === 'near'
        ? t('home.todoQuotaNear')
        : null;
  const recipientLabel =
    item.category === 'sign' ? t('home.todoSheetReceiverParty') : t('home.todoSheetTo');
  const summaryTimeLabel =
    item.category === 'sign' ? t('home.todoSheetInitiatedAt') : t('home.todoSheetTime');
  const progressSteps = useMemo(() => resolveHomeTodoDetailProgressSteps(item), [item]);

  const styles = StyleSheet.create({
    root: {
      alignSelf: 'stretch',
      marginTop: sheetContentMarginTop,
    },
    hero: {
      alignItems: 'center',
      alignSelf: 'stretch',
    },
    iconBelow: {
      marginBottom: edsPx(spacing['spacing-4']),
    },
    payAmount: {
      marginTop: edsPx(spacing['spacing-1']),
      textAlign: 'center',
    },
    dividerWrap: {
      marginTop: edsPx(spacing['spacing-7']),
      marginBottom: edsPx(spacing['spacing-4']),
      alignSelf: 'stretch',
    },
    initiatorValue: {
      alignItems: 'flex-end',
      gap: edsPx(spacing['spacing-0']),
      maxWidth: '100%',
    },
    initiatorTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: edsPx(spacing['spacing-1']),
      maxWidth: '100%',
    },
    /** 字段 → 展开 · `db3d268` `viewDetails.marginTop`；展开 → 底栏 · 补足 `actions` 浮层前留白（勿 `actionsBlankCompensation` 压矮 adaptive）。 */
    expandWrap: {
      marginTop: edsPx(spacing['spacing-5']),
      marginBottom: edsPx(spacing['spacing-5']),
      alignItems: 'center',
      alignSelf: 'stretch',
    },
    expandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: edsPx(spacing['spacing-05']),
    },
  });

  const initiatorRow = (
    <DetailFieldRow label={t('home.todoSheetInitiator')}>
      <View style={styles.initiatorValue}>
        <View style={styles.initiatorTop}>
          <EgAvatar
            name={detail.initiatorName}
            size="xs"
            colorIndex={detail.initiatorColorIndex}
            accessibilityLabel={detail.initiatorName}
          />
          <SceneText variant="bodyMedium" numberOfLines={1}>
            {detail.initiatorName}
          </SceneText>
        </View>
        <SceneText variant="bodySmallSecondary" numberOfLines={1}>
          {maskEmail(detail.initiatorEmail)}
        </SceneText>
      </View>
    </DetailFieldRow>
  );

  const summaryFieldsWithInitiator = (
    <EgDataList rowGap={edsPx(spacing['spacing-0'])}>
      {initiatorRow}
      <DetailFieldRow label={recipientLabel}>
        <SceneText variant="body" numberOfLines={1} style={{ textAlign: 'right' }}>
          {truncateAddress(detail.recipientAddress)}
        </SceneText>
      </DetailFieldRow>
      <DetailFieldRow label={summaryTimeLabel}>
        <SceneText variant="body" style={{ textAlign: 'right' }}>
          {formatMobileDateTime(detail.occurredAt)}
        </SceneText>
      </DetailFieldRow>
      <DetailFieldRow label={t('home.todoSheetRemark')}>
        <SceneText variant="body" style={{ textAlign: 'right' }}>
          {remarkText}
        </SceneText>
      </DetailFieldRow>
    </EgDataList>
  );

  const fullFieldsWithInitiator = (
    <View style={{ alignSelf: 'stretch' }}>
      <EgDataList rowGap={edsPx(spacing['spacing-0'])}>
        {initiatorRow}
        <DetailFieldRow label={t('home.todoSheetSender')}>
          <TodoDetailAddressValue address={detail.senderAddress} />
        </DetailFieldRow>
        <DetailFieldRow label={t('home.todoSheetReceiverParty')}>
          <TodoDetailAddressValue address={detail.recipientAddress} />
        </DetailFieldRow>
        <DetailFieldRow label={t('home.todoSheetPayoutWallet')}>
          <SceneText
            variant="bodySmallMedium"
            numberOfLines={2}
            ellipsizeMode="tail"
            style={{ textAlign: 'right' }}
          >
            {detail.payoutWalletName}
          </SceneText>
        </DetailFieldRow>
        <DetailFieldRow label={t('home.todoSheetTime')}>
          <SceneText variant="body" style={{ textAlign: 'right' }}>
            {formatMobileDateTime(detail.occurredAt)}
          </SceneText>
        </DetailFieldRow>
        <DetailFieldRow label={t('home.todoSheetMemo')}>
          <SceneText variant="body" style={{ textAlign: 'right' }}>
            {memoText}
          </SceneText>
        </DetailFieldRow>
        <DetailFieldRow label={t('home.todoSheetRemark')}>
          <SceneText variant="body" style={{ textAlign: 'right' }}>
            {remarkText}
          </SceneText>
        </DetailFieldRow>
      </EgDataList>
      {item.category === 'errorCallback' ? null : (
        <HomeTodoApprovalProgressSection steps={progressSteps} />
      )}
    </View>
  );

  return (
    <View style={styles.root}>
      {quotaAlertText ? (
        <SceneText
          variant="bodySmall"
          style={{
            color: String(colors[quotaAlert === 'over' ? 'status-danger' : 'status-warning']),
            textAlign: 'center',
            marginBottom: edsPx(spacing['spacing-3']),
          }}
        >
          {quotaAlertText}
        </SceneText>
      ) : null}
      <View style={styles.hero}>
        <View style={styles.iconBelow}>
          {cryptoSymbol ? (
            <EgSymbol
              name={cryptoSymbol}
              mode={mode}
              displayPx={iconPx}
              accessibilityLabel={item.currency}
            />
          ) : (
            <View
              style={{
                width: iconPx,
                height: iconPx,
                borderRadius: edsPx(spacing['radius-full']),
                backgroundColor: String(colors['material-card-deep']),
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <SceneText variant="bodySemibold">{item.currency.slice(0, 1)}</SceneText>
            </View>
          )}
        </View>
        <SceneText variant="headline" style={{ textAlign: 'center' }}>
          {`${formatDisplayCryptoAmount(item.amount)} ${item.currency}`}
        </SceneText>
        <SceneText variant="secondary" style={styles.payAmount}>
          {businessLabel}
        </SceneText>
      </View>

      <View style={styles.dividerWrap}>
        <EgDivider variant="module" mode={mode} />
      </View>

      <EgEdsAnimaDeformSwap
        active={deformActive}
        from={summaryFieldsWithInitiator}
        to={fullFieldsWithInitiator}
        flowMeasure="from"
      />

      {deformActive ? null : (
        <View style={styles.expandWrap} testID="home-todo-sheet-expand">
          <View style={styles.expandRow}>
            <EgLink
              mode={mode}
              size="md"
              tone="brand"
              label={t('home.todoSheetExpand')}
              onPress={expand}
              accessibilityLabel={t('home.todoSheetExpand')}
            />
            <EgSymbol
              name="eds-arrow-down-ios"
              mode={mode}
              size="xs"
              strokeColorToken="stroke-color-brand"
              accessibilityLabel=""
            />
          </View>
        </View>
      )}
    </View>
  );
}

/** 首页待办 Sheet · deform 展开 + 通过/驳回走全局验证浮层（不关 Sheet）。 */
export function HomeTodoDetailSheet({
  visible,
  item,
  onDismiss,
  onNavigateToApprovalVerify = () => {},
  onSignAction = () => {},
  onCallbackPush = () => {},
  onCallbackIgnore = () => {},
}: HomeTodoDetailSheetProps) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const callbackOperable = useHomeStore((state) => state.todoCallbackOperable);
  const [sheetDetent, setSheetDetent] = useState<EgSheetsDetent>('adaptive');
  const lastItemRef = useRef(item);
  if (item) {
    lastItemRef.current = item;
  }
  const shownItem = item ?? lastItemRef.current;

  useEffect(() => {
    if (visible) {
      setSheetDetent('adaptive');
    }
  }, [shownItem?.id, visible]);

  const handleDismiss = useCallback(() => {
    Keyboard.dismiss();
    onDismiss();
  }, [onDismiss]);

  const openApprovalVerify = useCallback(
    (action: HomeTodoApprovalAction) => {
      if (!shownItem) {
        return;
      }
      Keyboard.dismiss();
      onNavigateToApprovalVerify({ action: action, item: shownItem });
    },
    [shownItem, onNavigateToApprovalVerify],
  );

  const openApproveVerify = useCallback(() => {
    openApprovalVerify('approve');
  }, [openApprovalVerify]);

  const openRejectVerify = useCallback(() => {
    openApprovalVerify('reject');
  }, [openApprovalVerify]);

  const sheetContentMarginTop = useMemo(() => {
    const sheetsChrome = egNavBarScrollContentReserve(
      0,
      edsPx(spacing['spacing-4']),
      edsPx(spacing['spacing-2']),
    );
    return edsPx(spacing['spacing-9']) - sheetsChrome;
  }, [spacing]);

  const detailActions = useMemo(() => {
    if (!shownItem) {
      return null;
    }
    if (shownItem.category === 'sign') {
      return (
        <TodoSheetDualActions
          mode={mode}
          spacing={spacing}
          leftLabel={t('home.todoSheetReject')}
          rightLabel={t('home.todoSheetSign')}
          onLeft={() => onSignAction({ action: 'reject', item: shownItem })}
          onRight={() => onSignAction({ action: 'sign', item: shownItem })}
          leftTestID="home-todo-sheet-reject"
          rightTestID="home-todo-sheet-sign"
        />
      );
    }
    if (shownItem.category === 'errorCallback') {
      if (!callbackOperable) {
        return null;
      }
      return (
        <TodoSheetDualActions
          mode={mode}
          spacing={spacing}
          leftLabel={t('home.todoSheetIgnore')}
          rightLabel={t('home.todoSheetPush')}
          onLeft={() => onCallbackIgnore(shownItem)}
          onRight={() => onCallbackPush(shownItem)}
          leftTestID="home-todo-sheet-ignore"
          rightTestID="home-todo-sheet-push"
        />
      );
    }
    return (
      <TodoSheetApprovalActions
        mode={mode}
        spacing={spacing}
        onApprove={openApproveVerify}
        onReject={openRejectVerify}
      />
    );
  }, [
    callbackOperable,
    shownItem,
    mode,
    onCallbackIgnore,
    onCallbackPush,
    onSignAction,
    openApproveVerify,
    openRejectVerify,
    spacing,
    t,
  ]);

  return (
    <EgSheets
      visible={visible && shownItem != null}
      onDismiss={handleDismiss}
      mode={mode}
      {...cregisEgSheetsScrollEdgeProps}
      showRight
      dismissible
      detents={['adaptive', 'large']}
      initialDetent="adaptive"
      detent={sheetDetent}
      onDetentChange={setSheetDetent}
      actions={detailActions}
      showActions={detailActions != null}
    >
      {shownItem ? (
        <View style={{ alignSelf: 'stretch' }}>
          <TodoSheetDetailBody
            item={shownItem}
            sheetContentMarginTop={sheetContentMarginTop}
          />
        </View>
      ) : null}
    </EgSheets>
  );
}