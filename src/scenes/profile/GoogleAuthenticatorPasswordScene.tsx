import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';

import { EgVerifyPage } from '@/eds/verify';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { useSceneBack } from '@/scenes/shared/CregisSplitPage';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';
import { useEgVerifyConfirmFlow } from '@/scenes/shared/useEgVerifyConfirmFlow';
import { useEgVerifySuccessDismiss } from '@/scenes/shared/useEgVerifySuccessDismiss';

/** 绑定 Google 验证器 · 交易密码 — `EgVerifyPage` 与 Showcase 一致。 */
export function GoogleAuthenticatorPasswordScene() {
  const goBack = useSceneBack();
  const { mode } = useEdsTheme();
  const [password, setPassword] = useState('');
  const [sessionKey, setSessionKey] = useState(0);

  const { verifyState, failureCount, handleConfirm, resetVerifyState } = useEgVerifyConfirmFlow({
    validate: isCregisMockTradePassword,
  });

  useFocusEffect(
    useCallback(() => {
      resetVerifyState();
      setPassword('');
      setSessionKey((key) => key + 1);
    }, [resetVerifyState]),
  );

  const finishAfterSuccess = useCallback(() => {
    goBack();
  }, [goBack]);

  useEgVerifySuccessDismiss(verifyState, sessionKey, true, finishAfterSuccess);

  return (
    <EgVerifyPage
      key={sessionKey}
      mode={mode}
      onDismiss={goBack}
      keyboardShouldPersistTaps="handled"
      type="trade-password"
      state={verifyState}
      failureCount={failureCount}
      value={password}
      onChangeText={setPassword}
      onConfirm={handleConfirm}
      onLockedConfirm={goBack}
      testID="google-auth-password-verify"
    />
  );
}