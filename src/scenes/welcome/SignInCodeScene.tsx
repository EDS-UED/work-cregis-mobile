import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NavigationProp, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { EgInput } from '@/eds/input';
import { EgLink } from '@/eds/link-button';
import { EgDecorButton } from '@/eds/scene-buttons';
import { EgVerifySymbolRing } from '@/eds/verify';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { AuthStackParamList } from '@/navigation/types';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { useHomeStore } from '@/store';
import { edsPx, edsSceneContentInset } from '@/utils/edsTheme';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;

function maskSignInEmail(email: string): string {
  const at = email.indexOf('@');
  if (at <= 1) return email;
  const local = email.slice(0, at);
  return `${local[0]}${'*'.repeat(local.length - 1)}${email.slice(at)}`;
}

function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/** 登录验证码。倒计时在输入下方，继续按钮沉底，用装饰绿。 */
export function SignInCodeScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, 'SignInCode'>>();
  const insets = useSafeAreaInsets();
  const { mode, spacing } = useEdsTheme();
  const setAccountEmail = useHomeStore((state) => state.setAccountEmail);
  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const email = route.params.email;
  const continueLabel = t('welcome.emailContinue');
  const canContinue = code.length >= CODE_LENGTH;
  const buttonHeight = edsPx(spacing['button-lg']);
  const dockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const fieldInset = edsSceneContentInset(spacing);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((current) => (current > 0 ? current - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <SceneScaffold
      title=""
      showNavBack
      showNavTitle={false}
      contentPaddingBottom={buttonHeight + edsPx(spacing['spacing-5'])}
      fixedBottomChrome={
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingLeft: insets.left + fieldInset,
            paddingRight: insets.right + fieldInset,
            paddingBottom: dockBottom,
          }}
        >
          <EgDecorButton
            mode={mode}
            size="lg"
            figmaType="primary"
            label={continueLabel}
            disabled={!canContinue}
            accessibilityLabel={continueLabel}
            onPress={() => {
              if (!canContinue) return;
              setAccountEmail(email);
              navigation.navigate('SignInAuthenticator', { email });
            }}
            style={{ alignSelf: 'stretch' }}
            testID="sign-in-code-continue"
          />
        </View>
      }
    >
      <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-5']) }}>
        <EgVerifySymbolRing state="idle" iconName="eds-email-fill" mode={mode} />
        <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-3']) }}>
          <SceneText variant="headline" style={{ textAlign: 'center' }}>
            {t('welcome.codeTitle')}
          </SceneText>
          <SceneText variant="bodySmallSecondary" style={{ textAlign: 'center' }}>
            {t('welcome.codeBody', { email: maskSignInEmail(email) })}
          </SceneText>
        </View>
        <View style={{ alignSelf: 'stretch', gap: edsPx(spacing['spacing-3']) }}>
          <EgInput
            mode={mode}
            size="xl"
            value={code}
            autoFocus
            placeholder={t('welcome.codePlaceholder')}
            onChangeText={(next) => setCode(next.replace(/\D/g, '').slice(0, CODE_LENGTH))}
            accessibilityLabel={t('welcome.codeTitle')}
            testID="sign-in-code-input"
          />
          {seconds > 0 ? (
            <SceneText variant="bodySmallSecondary" style={{ textAlign: 'center' }}>
              {t('welcome.codeResend', { time: formatCountdown(seconds) })}
            </SceneText>
          ) : (
            <EgLink
              mode={mode}
              size="md"
              tone="brand"
              label={t('welcome.codeResendAction')}
              accessibilityLabel={t('welcome.codeResendAction')}
              onPress={() => setSeconds(RESEND_SECONDS)}
              style={{ alignSelf: 'center' }}
              testID="sign-in-code-resend"
            />
          )}
        </View>
      </View>
    </SceneScaffold>
  );
}
