import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgVerifyPage, type EgVerifyType } from '@/eds/verify';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  type CregisVerifyPopOutcome,
  useCregisVerifyOverlay,
} from '@/scenes/shared/cregisVerifyOverlayContext';
import { useAccountEmail } from '@/scenes/shared/homeUserIdentity';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';
import { useEgVerifyConfirmFlow } from '@/scenes/shared/useEgVerifyConfirmFlow';
import { useEgVerifySuccessDismiss } from '@/scenes/shared/useEgVerifySuccessDismiss';
import { useCregisVerifyStore } from '@/store/useCregisVerifyStore';
import { maskEmail } from '@/utils/maskEmail';

type CregisVerifyOverlayScreenProps = {
  presentationKey: number;
};

/** 浮层验证 — `EgVerifyPage` 扁平 API（与 Showcase `verify-demo` 一致）。 */
export function CregisVerifyOverlayScreen({ presentationKey }: CregisVerifyOverlayScreenProps) {
  const navigation = useNavigation();
  const { finishVerifyPage, exitOverlay } = useCregisVerifyOverlay();
  const { t } = useTranslation();
  const { mode } = useEdsTheme();
  const accountEmail = useAccountEmail();
  const request = useCregisVerifyStore((state) => state.request);
  const requestRef = useRef(request);
  requestRef.current = request;
  const confirmedValueRef = useRef('');

  const requestedType: EgVerifyType = request?.type ?? 'trade-password';
  const [verifyType, setVerifyType] = useState<EgVerifyType>(requestedType);
  const [password, setPassword] = useState('');

  const validatePassword = useCallback(
    (value: string) =>
      requestRef.current?.validate
        ? requestRef.current.validate(value)
        : isCregisMockTradePassword(value),
    [],
  );

  const { verifyState, failureCount, handleConfirm, resetVerifyState } = useEgVerifyConfirmFlow({
    validate: validatePassword,
  });

  useEffect(() => {
    setVerifyType(requestedType);
    resetVerifyState();
    setPassword('');
    confirmedValueRef.current = '';
  }, [presentationKey, requestedType, resetVerifyState]);

  const clearEntry = useCallback(() => {
    resetVerifyState();
    setPassword('');
    confirmedValueRef.current = '';
  }, [resetVerifyState]);

  /** Google 与邮箱互相切换。EDS 预设按钮默认不改 type，业务在此接上。 */
  const handleSwitch = useCallback(() => {
    setVerifyType((current) => {
      if (current === 'google') return 'email';
      if (current === 'email') return 'google';
      return current;
    });
    clearEntry();
  }, [clearEntry]);

  const popVerifyPage = useCallback(
    (outcome: CregisVerifyPopOutcome) => {
      Keyboard.dismiss();
      finishVerifyPage(outcome);
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        exitOverlay();
      }
    },
    [exitOverlay, finishVerifyPage, navigation],
  );

  const handleCancel = useCallback(() => {
    requestRef.current?.onCancel?.();
    popVerifyPage({ kind: 'cancel' });
  }, [popVerifyPage]);

  const handleConfirmWithValue = useCallback(
    (text: string) => {
      if (verifyState === 'verifying' || verifyState === 'success') {
        return;
      }
      confirmedValueRef.current = text;
      handleConfirm(text);
    },
    [handleConfirm, verifyState],
  );

  const handleSuccessDismissed = useCallback(() => {
    popVerifyPage({ kind: 'success', value: confirmedValueRef.current });
  }, [popVerifyPage]);

  useEgVerifySuccessDismiss(verifyState, presentationKey, request != null, handleSuccessDismissed);

  const canSwitch = verifyType === 'google' || verifyType === 'email';

  return (
    <EgVerifyPage
      key={`${presentationKey}-${verifyType}`}
      mode={mode}
      onDismiss={handleCancel}
      keyboardShouldPersistTaps="handled"
      type={verifyType}
      state={verifyState}
      failureCount={failureCount}
      value={password}
      onChangeText={setPassword}
      verification={
        verifyType === 'email' ? t('welcome.codeBody', { email: maskEmail(accountEmail) }) : undefined
      }
      onConfirm={handleConfirmWithValue}
      onSwitch={canSwitch ? handleSwitch : undefined}
      onLockedConfirm={handleCancel}
      testID="cregis-verify-gate"
    />
  );
}