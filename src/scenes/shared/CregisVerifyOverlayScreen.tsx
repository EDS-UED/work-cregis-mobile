import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard } from 'react-native';

import { EgVerifyPage, type EgVerifyType } from '@/eds/verify';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  type CregisVerifyPopOutcome,
  useCregisVerifyOverlay,
} from '@/scenes/shared/cregisVerifyOverlayContext';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';
import { useEgVerifyConfirmFlow } from '@/scenes/shared/useEgVerifyConfirmFlow';
import { useEgVerifySuccessDismiss } from '@/scenes/shared/useEgVerifySuccessDismiss';
import { useCregisVerifyStore } from '@/store/useCregisVerifyStore';

type CregisVerifyOverlayScreenProps = {
  presentationKey: number;
};

/** 浮层验证 — `EgVerifyPage` 扁平 API（与 Showcase `verify-demo` 一致）。 */
export function CregisVerifyOverlayScreen({ presentationKey }: CregisVerifyOverlayScreenProps) {
  const navigation = useNavigation();
  const { finishVerifyPage, exitOverlay } = useCregisVerifyOverlay();
  const { mode } = useEdsTheme();
  const request = useCregisVerifyStore((state) => state.request);
  const requestRef = useRef(request);
  requestRef.current = request;
  const confirmedValueRef = useRef('');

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
    resetVerifyState();
    setPassword('');
    confirmedValueRef.current = '';
  }, [presentationKey, resetVerifyState]);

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

  const verifyType: EgVerifyType = request?.type ?? 'trade-password';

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
      onConfirm={handleConfirmWithValue}
      onLockedConfirm={handleCancel}
      testID="cregis-verify-gate"
    />
  );
}