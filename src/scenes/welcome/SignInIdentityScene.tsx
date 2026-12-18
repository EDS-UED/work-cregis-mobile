import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NavigationProp, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';

import { EgInput } from '@/eds/input';
import { egNavBarNativeStackHeaderGlassItem, shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';
import { EgSymbol } from '@/eds/profile-icons';
import { EgDecorButton, EgSymbolAction } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { AuthStackParamList } from '@/navigation/types';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { useAuthStore, useHomeStore } from '@/store';
import { edsPx, edsSceneContentInset } from '@/utils/edsTheme';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 60;

function maskSignInEmail(email: string): string {
  const at = email.indexOf('@');
  if (at <= 1) return email;
  const local = email.slice(0, at);
  return `${local[0]}${'*'.repeat(local.length - 1)}${email.slice(at)}`;
}

function digitsOnly(text: string): string {
  return text.replace(/\D/g, '').slice(0, CODE_LENGTH);
}

/** `EgInput` 运行时接受尾槽；公开类型尚未声明。 */
function fieldTrailing(trailing: ReactNode) {
  return { trailing } as React.ComponentProps<typeof EgInput>;
}

/** 校验之后：邮箱验证码与谷歌验证码。 */
export function SignInIdentityScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, 'SignInIdentity'>>();
  const insets = useSafeAreaInsets();
  const { mode, spacing, colors } = useEdsTheme();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const setAccountEmail = useHomeStore((state) => state.setAccountEmail);
  const setGoogleAuthenticatorBound = useHomeStore((state) => state.setGoogleAuthenticatorBound);
  const enterApp = useAuthStore((state) => state.enterApp);
  const email = route.params.email;
  const [emailCode, setEmailCode] = useState('');
  const [googleCode, setGoogleCode] = useState('');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const closeLabel = t('common.close');
  const confirmLabel = t('welcome.gaConfirm');
  const canConfirm = emailCode.length >= CODE_LENGTH && googleCode.length >= CODE_LENGTH;
  const buttonHeight = edsPx(spacing['button-lg']);
  const dockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const contentInset = edsSceneContentInset(spacing);
  const sectionGap = edsPx(spacing['spacing-6']);
  const fieldGap = edsPx(spacing['spacing-2']);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((current) => (current > 0 ? current - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const close = () => navigation.goBack();

  const closeControl = (
    <EgSymbolAction
      mode={mode}
      size="sm"
      tone="shallow"
      icon="eds-close"
      accessibilityLabel={closeLabel}
      onPress={close}
    />
  );

  useLayoutEffect(() => {
    if (!nativeNavBar) return;
    navigation.setOptions({
      headerBackVisible: false,
      unstable_headerRightItems: () => [
        egNavBarNativeStackHeaderGlassItem(
          <EgSymbolAction
            mode={mode}
            size="sm"
            tone="shallow"
            icon="eds-close"
            accessibilityLabel={closeLabel}
            onPress={() => navigation.goBack()}
          />,
        ),
      ],
    });
  }, [closeLabel, mode, nativeNavBar, navigation]);

  const pasteGoogleCode = () => {
    void Clipboard.getStringAsync()
      .then((text) => {
        const digits = digitsOnly(text);
        if (digits) setGoogleCode(digits);
      })
      .catch(() => undefined);
  };

  const emailTrailing =
    seconds > 0 ? (
      <SceneText variant="bodySmallSecondary">
        {t('welcome.identityEmailResendIn', { time: `${seconds}s` })}
      </SceneText>
    ) : (
      <Pressable accessibilityRole="button" onPress={() => setSeconds(RESEND_SECONDS)}>
        <SceneText variant="bodySmallStrong" style={{ color: String(colors['text-brand']) }}>
          {t('welcome.identityEmailResend')}
        </SceneText>
      </Pressable>
    );

  return (
    <SceneScaffold
      title=""
      showNavBack={false}
      customHeaderTitle={() => (
        <EgSymbol
          name="eds-google-authenticator-colorful"
          mode={mode}
          displayPx={edsPx(spacing['symbol-lg'])}
          accessibilityLabel="Cregis"
        />
      )}
      overlayNavTrailing={nativeNavBar ? undefined : closeControl}
      contentPaddingHorizontal={contentInset}
      contentPaddingBottom={buttonHeight + edsPx(spacing['spacing-5'])}
      fixedBottomChrome={
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingLeft: insets.left + contentInset,
            paddingRight: insets.right + contentInset,
            paddingBottom: dockBottom,
          }}
        >
          <EgDecorButton
            mode="light"
            size="lg"
            figmaType="primary"
            label={confirmLabel}
            disabled={!canConfirm}
            accessibilityLabel={confirmLabel}
            onPress={() => {
              if (!canConfirm) return;
              setAccountEmail(email);
              setGoogleAuthenticatorBound(true);
              enterApp();
            }}
            style={{ alignSelf: 'stretch' }}
            testID="sign-in-identity-confirm"
          />
        </View>
      }
    >
      <View style={{ alignSelf: 'stretch', gap: sectionGap, paddingTop: edsPx(spacing['spacing-5']) }}>
        <View style={{ gap: fieldGap }}>
          <SceneText variant="headline">{t('welcome.identityTitle')}</SceneText>
          <SceneText variant="bodySmallSecondary">{t('welcome.identityBody')}</SceneText>
        </View>
        <View style={{ gap: fieldGap }}>
          <SceneText variant="body">{t('welcome.identityEmailLabel')}</SceneText>
          <EgInput
            mode={mode}
            size="xl"
            showClear={false}
            value={emailCode}
            placeholder={t('welcome.codePlaceholder')}
            onChangeText={(text) => setEmailCode(digitsOnly(text))}
            accessibilityLabel={t('welcome.identityEmailLabel')}
            testID="sign-in-identity-email-code"
            {...fieldTrailing(emailTrailing)}
          />
          <SceneText variant="bodySmallSecondary">
            {t('welcome.identityEmailSent', { email: maskSignInEmail(email) })}
          </SceneText>
        </View>
        <View style={{ gap: fieldGap }}>
          <SceneText variant="body">{t('welcome.identityGoogleLabel')}</SceneText>
          <EgInput
            mode={mode}
            size="xl"
            showClear={false}
            value={googleCode}
            placeholder={t('welcome.codePlaceholder')}
            onChangeText={(text) => setGoogleCode(digitsOnly(text))}
            accessibilityLabel={t('welcome.identityGoogleLabel')}
            testID="sign-in-identity-google-code"
            {...fieldTrailing(
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('welcome.identityPaste')}
                onPress={pasteGoogleCode}
              >
                <SceneText variant="bodySmallStrong" style={{ color: String(colors['text-brand']) }}>
                  {t('welcome.identityPaste')}
                </SceneText>
              </Pressable>,
            )}
          />
        </View>
      </View>
    </SceneScaffold>
  );
}
