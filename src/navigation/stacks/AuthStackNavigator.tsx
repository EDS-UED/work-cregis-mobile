import { AccountLoginScene } from '@/scenes/welcome/AccountLoginScene';
import { SignInAuthenticatorKeyScene } from '@/scenes/welcome/SignInAuthenticatorKeyScene';
import { SignInIdentityScene } from '@/scenes/welcome/SignInIdentityScene';
import { SignInAuthenticatorScene } from '@/scenes/welcome/SignInAuthenticatorScene';
import { WelcomeScene } from '@/scenes/welcome/WelcomeScene';
import { SignInCodeScene } from '@/scenes/welcome/SignInCodeScene';
import { SignInEmailScene } from '@/scenes/welcome/SignInEmailScene';

import { createCregisPageStackNavigator } from '@/navigation/createCregisPageStackNavigator';
import { useCregisStackScreenOptions } from '@/navigation/screenOptions/useCregisStackScreenOptions';
import { useEgVerifyStackScreenOptions } from '@/scenes/shared/useEgVerifyStackScreenOptions';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store';

const Stack = createCregisPageStackNavigator<AuthStackParamList>();

/** 未登录：欢迎或已有账户登录 → 邮箱 → 验证码 → 下载验证器 → 密钥 → 身份验证。 */
export function AuthStackNavigator() {
  const screenOptions = useCregisStackScreenOptions();
  const verifyScreenOptions = useEgVerifyStackScreenOptions();
  const signedOutEntry = useAuthStore((state) => state.signedOutEntry);

  return (
    <Stack.Navigator
      initialRouteName={signedOutEntry === 'account' ? 'AccountLogin' : 'Welcome'}
      screenOptions={screenOptions}
    >
      <Stack.Screen
        name="Welcome"
        component={WelcomeScene}
        options={(props) => ({
          ...screenOptions(props),
          title: '',
        })}
      />
      <Stack.Screen
        name="AccountLogin"
        component={AccountLoginScene}
        options={(props) => ({
          ...screenOptions(props),
          title: '',
        })}
      />
      <Stack.Screen
        name="SignInEmail"
        component={SignInEmailScene}
        options={(props) => ({
          ...screenOptions(props),
          title: '',
        })}
      />
      <Stack.Screen
        name="LoginEmail"
        component={SignInEmailScene}
        options={(props) => ({
          ...screenOptions(props),
          title: '',
        })}
      />
      <Stack.Screen
        name="SignInCode"
        component={SignInCodeScene}
        options={(props) => ({
          ...screenOptions(props),
          ...verifyScreenOptions(props),
        })}
      />
      <Stack.Screen
        name="SignInAuthenticator"
        component={SignInAuthenticatorScene}
        options={(props) => ({
          ...screenOptions(props),
          title: '',
        })}
      />
      <Stack.Screen
        name="SignInAuthenticatorKey"
        component={SignInAuthenticatorKeyScene}
        options={(props) => ({
          ...screenOptions(props),
          title: '',
        })}
      />
      <Stack.Screen
        name="SignInIdentity"
        component={SignInIdentityScene}
        options={(props) => ({
          ...screenOptions(props),
          title: '',
        })}
      />
    </Stack.Navigator>
  );
}
