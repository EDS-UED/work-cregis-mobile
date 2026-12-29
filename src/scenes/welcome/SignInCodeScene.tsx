import { useCallback, useState } from 'react';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import type { NavigationProp, RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { EgVerifyPage } from '@/eds/verify';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { AuthStackParamList } from '@/navigation/types';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';
import { useEgVerifyConfirmFlow } from '@/scenes/shared/useEgVerifyConfirmFlow';
import { useEgVerifySuccessDismiss } from '@/scenes/shared/useEgVerifySuccessDismiss';
import { useAuthStore, useHomeStore } from '@/store';

import { maskEmail } from '@/utils/maskEmail';

/** 邮箱验证码 · `EgVerifyPage` type `email`。注册继续绑定验证器；登录成功后进入 App。 */
export function SignInCodeScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, 'SignInCode'>>();
  const { mode } = useEdsTheme();
  const setAccountEmail = useHomeStore((state) => state.setAccountEmail);
  const enterApp = useAuthStore((state) => state.enterApp);
  const email = route.params.email;
  const isLogin = route.params.login === true;
  const [code, setCode] = useState('');
  const [sessionKey, setSessionKey] = useState(0);

  const { verifyState, failureCount, handleConfirm, resetVerifyState } = useEgVerifyConfirmFlow({
    validate: isCregisMockTradePassword,
  });

  useFocusEffect(
    useCallback(() => {
      resetVerifyState();
      setCode('');
      setSessionKey((key) => key + 1);
    }, [resetVerifyState]),
  );

  const finishAfterSuccess = useCallback(() => {
    setAccountEmail(email);
    if (isLogin) {
      enterApp();
      return;
    }
    navigation.navigate('SignInAuthenticator', { email });
  }, [email, enterApp, isLogin, navigation, setAccountEmail]);

  useEgVerifySuccessDismiss(verifyState, sessionKey, true, finishAfterSuccess);

  return (
    <EgVerifyPage
      key={sessionKey}
      mode={mode}
      onDismiss={() => navigation.goBack()}
      keyboardShouldPersistTaps="handled"
      type="email"
      state={verifyState}
      failureCount={failureCount}
      value={code}
      onChangeText={setCode}
      verification={t('welcome.codeBody', { email: maskEmail(email) })}
      onConfirm={handleConfirm}
      onLockedConfirm={() => navigation.goBack()}
      onResend={() => {
        resetVerifyState();
        setCode('');
        setSessionKey((key) => key + 1);
      }}
      testID="sign-in-code-verify"
    />
  );
}
