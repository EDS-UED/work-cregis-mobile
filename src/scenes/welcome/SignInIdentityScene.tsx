import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NavigationProp, RouteProp } from '@react-navigation/native';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { AuthStackParamList } from '@/navigation/types';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';
import { presentCregisVerify, useAuthStore, useHomeStore } from '@/store';
import { edsPageBackground } from '@/utils/edsTheme';

/** 注册收尾 · 依次拉起邮箱与 Google 全屏验证。 */
export function SignInIdentityScene() {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, 'SignInIdentity'>>();
  const { colors } = useEdsTheme();
  const setAccountEmail = useHomeStore((state) => state.setAccountEmail);
  const setGoogleAuthenticatorBound = useHomeStore((state) => state.setGoogleAuthenticatorBound);
  const enterApp = useAuthStore((state) => state.enterApp);
  const email = route.params.email;
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) {
      return;
    }
    startedRef.current = true;
    presentCregisVerify({
      type: 'email',
      validate: isCregisMockTradePassword,
      onSuccess: () => {
        presentCregisVerify({
          type: 'google',
          validate: isCregisMockTradePassword,
          onSuccess: () => {
            setAccountEmail(email);
            setGoogleAuthenticatorBound(true);
            enterApp();
          },
          onCancel: () => navigation.goBack(),
        });
      },
      onCancel: () => navigation.goBack(),
    });
  }, [email, enterApp, navigation, setAccountEmail, setGoogleAuthenticatorBound]);

  return <View style={{ flex: 1, backgroundColor: edsPageBackground(colors) }} />;
}
