import type { ReactNode } from 'react';
import { Linking, Platform, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NavigationProp, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { EgBrandButton } from '@/eds/brand-button';
import { EgSymbol } from '@/eds/profile-icons';
import { EgDecorButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { AuthStackParamList } from '@/navigation/types';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

const AUTHENTICATOR_STORE_URL =
  Platform.OS === 'android'
    ? 'https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2'
    : 'https://apps.apple.com/app/google-authenticator/id388497605';

/** 库按钮运行时接受前置图标，公开类型尚未声明。 */
function brandButtonIcon(icon: ReactNode) {
  return { icon } as object;
}

/** 注册校验之后：之后登录使用 Google 验证器。 */
export function SignInAuthenticatorScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, 'SignInAuthenticator'>>();
  const insets = useSafeAreaInsets();
  const { mode, spacing, colors } = useEdsTheme();
  const email = route.params.email;
  const downloadLabel = t('welcome.authenticatorDownload');
  const keyLabel = t('welcome.authenticatorGetKey');
  const buttonHeight = edsPx(spacing['button-lg']);
  const dockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const chromeHeight = buttonHeight + dockBottom;
  const tileSize = edsPx(spacing['spacing-20']);

  return (
    <SceneScaffold
      title=""
      showNavBack
      showNavTitle={false}
      contentPaddingBottom={chromeHeight}
      bodyScrollOverlay={
        <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}>
          <View
            pointerEvents="auto"
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: chromeHeight,
              left: 0,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: edsPx(spacing['spacing-8']),
            }}
          >
            <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-5']) }}>
              <View
                style={{
                  width: tileSize,
                  height: tileSize,
                  borderRadius: edsPx(spacing['radius-lg']),
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: String(colors['box-page-card']),
                }}
              >
                <EgSymbol
                  name="eds-google-authenticator-colorful"
                  mode={mode}
                  displayPx={edsPx(spacing['avatar-3xl'])}
                />
              </View>
              <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-3']) }}>
                <SceneText variant="headline" style={{ textAlign: 'center' }}>
                  {t('welcome.authenticatorTitle')}
                </SceneText>
                <SceneText variant="secondary" style={{ textAlign: 'center' }}>
                  {t('welcome.authenticatorBody')}
                </SceneText>
              </View>
              <EgBrandButton
                mode={mode}
                size="sm"
                figmaType="secondary"
                label={downloadLabel}
                accessibilityLabel={downloadLabel}
                onPress={() => {
                  void Linking.openURL(AUTHENTICATOR_STORE_URL).catch(() => undefined);
                }}
                style={{ alignSelf: 'center' }}
                testID="sign-in-authenticator-download"
                {...brandButtonIcon(
                  <EgSymbol
                    name="eds-arrow-download"
                    mode={mode}
                    size="sm"
                    strokeColorToken="text-brand"
                  />,
                )}
              />
            </View>
          </View>
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: chromeHeight + edsPx(spacing['spacing-8']),
              alignItems: 'center',
            }}
          >
            <View
              style={{
                width: edsPx(spacing['stroke-md']),
                height: edsPx(spacing['spacing-8']),
                backgroundColor: String(colors['stroke-divider-deep']),
              }}
            />
          </View>
        </View>
      }
      fixedBottomChrome={
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: edsPx(spacing['spacing-7']),
            paddingBottom: dockBottom,
          }}
        >
          <EgDecorButton
            mode="light"
            size="lg"
            figmaType="primary"
            label={keyLabel}
            accessibilityLabel={keyLabel}
            onPress={() => navigation.navigate('SignInAuthenticatorKey', { email })}
            style={{ alignSelf: 'stretch' }}
            testID="sign-in-authenticator-key"
          />
        </View>
      }
    />
  );
}
