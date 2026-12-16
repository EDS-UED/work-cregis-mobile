import { Image, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { EgLink } from '@/eds/link-button';
import { EgDecorButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { AuthStackParamList } from '@/navigation/types';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx, edsSceneContentInset } from '@/utils/edsTheme';

import cregisWordmark from '../../../assets/cregis-wordmark.png';

/** 未登录开屏。标识、文案与操作居中，沿用 EDS 页壳。 */
export function WelcomeScene() {
  const { t } = useTranslation();
  const { mode, spacing, typography } = useEdsTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const wordmark = Image.resolveAssetSource(cregisWordmark);
  const wordmarkHeight = edsPx(spacing['spacing-6']);
  const wordmarkAspect =
    wordmark?.width && wordmark.height ? wordmark.width / wordmark.height : undefined;
  const startLabel = t('welcome.continue');
  const logInLabel = t('welcome.logIn');
  const appVersion = Constants.expoConfig?.version ?? '';
  const openEmail = () => navigation.navigate('SignInEmail');
  const openLogin = () => navigation.navigate('LoginEmail');
  const buttonHeight = edsPx(spacing['button-lg']);
  const contentInset = edsSceneContentInset(spacing);
  const dockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const versionLineHeight = edsPx(typography['line-height-body-small']);
  const chromeHeight =
    buttonHeight +
    edsPx(spacing['spacing-3']) +
    edsPx(spacing['spacing-6']) +
    edsPx(spacing['spacing-3']) +
    versionLineHeight +
    dockBottom;

  return (
    <SceneScaffold
      title={t('welcome.title')}
      showNavTitle={false}
      contentPaddingBottom={chromeHeight}
      bodyScrollOverlay={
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
            paddingHorizontal: edsPx(spacing['spacing-5']),
          }}
        >
          <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-5']) }}>
            <Image
              source={cregisWordmark}
              accessibilityLabel="Cregis"
              resizeMode="contain"
              style={{
                height: wordmarkHeight,
                width: wordmarkAspect ? wordmarkHeight * wordmarkAspect : undefined,
              }}
            />
            <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-3']) }}>
              <SceneText variant="headline" style={{ textAlign: 'center' }}>
                {t('welcome.title')}
              </SceneText>
              <SceneText variant="bodySmallSecondary" style={{ textAlign: 'center' }}>
                {t('welcome.body')}
              </SceneText>
            </View>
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
            alignItems: 'center',
            gap: edsPx(spacing['spacing-3']),
            paddingLeft: insets.left + contentInset,
            paddingRight: insets.right + contentInset,
            paddingBottom: dockBottom,
          }}
        >
          <EgDecorButton
            label={startLabel}
            mode={mode}
            size="lg"
            figmaType="primary"
            accessibilityLabel={startLabel}
            onPress={openEmail}
            style={{ alignSelf: 'stretch' }}
            testID="welcome-continue"
          />
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: edsPx(spacing['spacing-1']),
            }}
          >
            <SceneText variant="bodySmallSecondary">{t('welcome.existingAccount')}</SceneText>
            <EgLink
              mode={mode}
              size="sm"
              tone="brand"
              label={logInLabel}
              accessibilityLabel={logInLabel}
              onPress={openLogin}
              style={{ alignSelf: 'center' }}
              testID="welcome-log-in"
            />
          </View>
          {appVersion ? (
            <SceneText variant="bodySmallSecondary" style={{ textAlign: 'center' }}>
              {t('welcome.version', { version: appVersion })}
            </SceneText>
          ) : null}
        </View>
      }
    />
  );
}
