import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';

import { EgVerify, EgVerifyPage } from '@/eds/verify';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { useSceneBack } from '@/scenes/shared/CregisSplitPage';
import { useEgVerifyConfirmFlow } from '@/scenes/shared/useEgVerifyConfirmFlow';
import { useEgVerifySuccessDismiss } from '@/scenes/shared/useEgVerifySuccessDismiss';

/** 绑定 Google 验证器 · 交易密码 — 设置流内全屏页（成功动画结束后返回）。 */
export function GoogleAuthenticatorPasswordScene() {
  const goBack = useSceneBack();
  const { mode } = useEdsTheme();
  const [password, setPassword] = useState('');
  const [sessionKey, setSessionKey] = useState(0);

  const { verifyState, handleConfirm, resetVerifyState } = useEgVerifyConfirmFlow();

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
    <EgVerifyPage mode={mode} onDismiss={goBack} keyboardShouldPersistTaps="handled">
      <EgVerify
        type="trade-password"
        layout="page"
        state={verifyState}
        value={password}
        onChangeText={setPassword}
        onConfirm={handleConfirm}
        mode={mode}
        testID="google-auth-password-verify"
      />
    </EgVerifyPage>
  );
}