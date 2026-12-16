import { useLayoutEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NavigationProp, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import { useTranslation } from 'react-i18next';

import { EgBrandButton } from '@/eds/brand-button';
import { EgSymbol } from '@/eds/profile-icons';
import { egNavBarNativeStackHeaderGlassItem, shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';
import { EgDecorButton, EgSymbolAction } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { AuthStackParamList } from '@/navigation/types';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPageBackground, edsPx, edsSceneContentInset } from '@/utils/edsTheme';

/** 稿面密钥，与二维码内容一致。 */
const GOOGLE_AUTH_SECRET = '4S7DPP5IDLHXKN0JWZGNKZVZQ6CHDQ6';

function authenticatorUri(email: string): string {
  return `otpauth://totp/Cregis:${encodeURIComponent(email)}?secret=${GOOGLE_AUTH_SECRET}&issuer=Cregis`;
}

function brandButtonIcon(icon: ReactNode) {
  return { icon } as object;
}

/** 获取密钥之后：扫码或复制密钥，再进入邮箱与谷歌验证。 */
export function SignInAuthenticatorKeyScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, 'SignInAuthenticatorKey'>>();
  const insets = useSafeAreaInsets();
  const { mode, spacing, colors } = useEdsTheme();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const email = route.params.email;
  const closeLabel = t('common.close');
  const copyLabel = t('welcome.authenticatorCopy');
  const verifyLabel = t('welcome.authenticatorVerify');
  const buttonHeight = edsPx(spacing['button-lg']);
  const dockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const contentInset = edsSceneContentInset(spacing);
  const qrSize = edsPx(spacing['spacing-20']) * 2;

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

  const copySecret = () => {
    void Clipboard.setStringAsync(GOOGLE_AUTH_SECRET, {
      android: { isSensitive: true },
    }).catch(() => undefined);
  };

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
            label={verifyLabel}
            accessibilityLabel={verifyLabel}
            onPress={() => navigation.navigate('SignInIdentity', { email })}
            style={{ alignSelf: 'stretch' }}
            testID="sign-in-authenticator-verify"
          />
        </View>
      }
    >
      <View style={{ alignSelf: 'stretch' }}>
        <View
          style={{
            alignSelf: 'stretch',
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: edsPx(spacing['spacing-3']),
            padding: edsPx(spacing['spacing-4']),
            borderRadius: edsPx(spacing['radius-lg']),
            backgroundColor: String(colors['status-success-weaken']),
          }}
        >
          <EgSymbol name="eds-user-security" mode={mode} size="md" strokeColorToken="text-brand" />
          <SceneText variant="bodySmall" style={{ flex: 1 }}>
            {t('welcome.authenticatorBindHint')}
          </SceneText>
        </View>
        <View
          style={{
            alignSelf: 'stretch',
            alignItems: 'center',
            marginTop: edsPx(spacing['spacing-10']),
          }}
        >
          <QRCode
            value={authenticatorUri(email)}
            size={qrSize}
            color={String(colors['text-base-primary'])}
            backgroundColor={edsPageBackground(colors)}
          />
        </View>
        <View
          style={{
            alignSelf: 'stretch',
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: edsPx(spacing['spacing-4']),
            gap: edsPx(spacing['spacing-3']),
          }}
        >
          <View style={{ flex: 1, minWidth: 0, gap: edsPx(spacing['spacing-1']) }}>
            <SceneText variant="bodySmallSecondary">{t('welcome.authenticatorSecretLabel')}</SceneText>
            <SceneText variant="bodyMediumStrong">{GOOGLE_AUTH_SECRET}</SceneText>
          </View>
          <EgBrandButton
            mode={mode}
            size="sm"
            figmaType="secondary"
            label={copyLabel}
            accessibilityLabel={copyLabel}
            onPress={copySecret}
            style={{ alignSelf: 'center' }}
            testID="sign-in-authenticator-copy"
            {...brandButtonIcon(
              <EgSymbol name="eds-copy" mode={mode} size="sm" strokeColorToken="text-brand" />,
            )}
          />
        </View>
      </View>
    </SceneScaffold>
  );
}
