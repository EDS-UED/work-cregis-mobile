import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';

import { EgLink } from '@/eds/link-button';
import { EgSymbol } from '@/eds/profile-icons';
import { EgDecorButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { useAccountEmail } from '@/scenes/shared/homeUserIdentity';
import { edsPageCardBackground, edsPx, edsSceneContentInset } from '@/utils/edsTheme';

/** 演示用绑定密钥，与二维码内容一致。 */
const GOOGLE_AUTH_SECRET = 'VFDEQQB43QYV7HGU2ZQFPYQGKBDL6TRW';

function authenticatorUri(email: string): string {
  return `otpauth://totp/Cregis:${encodeURIComponent(email)}?secret=${GOOGLE_AUTH_SECRET}&issuer=Cregis`;
}

/** 绑定 Google 验证器 · 二维码、密钥与复制。 */
export function GoogleAuthenticatorScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList, 'GoogleAuthenticator'>>();
  const insets = useSafeAreaInsets();
  const { mode, spacing, colors } = useEdsTheme();
  const email = useAccountEmail();
  const [footerHeight, setFooterHeight] = useState(0);
  const qrSize = edsPx(spacing['spacing-20']) * 2 + edsPx(spacing['spacing-8']);
  const corner = edsPx(spacing['spacing-6']);
  const stroke = edsPx(spacing['stroke-xl']);
  const frameColor = String(colors['text-base-primary']);

  const copySecret = () => {
    void Clipboard.setStringAsync(GOOGLE_AUTH_SECRET, {
      android: { isSensitive: true },
    }).catch(() => undefined);
  };

  return (
    <View style={{ flex: 1 }}>
      <SceneScaffold title={t('profile.googleAuthBindTitle')} showNavBack pageBackground="card">
        <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-5']) }}>
          <View
            style={{
              padding: edsPx(spacing['spacing-5']),
            }}
          >
            <QRCode
              value={authenticatorUri(email)}
              size={qrSize}
              color={frameColor}
              backgroundColor={edsPageCardBackground(colors)}
            />
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: corner,
                height: corner,
                borderTopWidth: stroke,
                borderLeftWidth: stroke,
                borderColor: frameColor,
              }}
            />
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: corner,
                height: corner,
                borderTopWidth: stroke,
                borderRightWidth: stroke,
                borderColor: frameColor,
              }}
            />
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: corner,
                height: corner,
                borderBottomWidth: stroke,
                borderLeftWidth: stroke,
                borderColor: frameColor,
              }}
            />
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: corner,
                height: corner,
                borderBottomWidth: stroke,
                borderRightWidth: stroke,
                borderColor: frameColor,
              }}
            />
          </View>
          <SceneText variant="bodyMediumStrong" style={{ textAlign: 'center' }}>
            {GOOGLE_AUTH_SECRET}
          </SceneText>
          <EgLink
            mode={mode}
            size="md"
            tone="brand"
            label={t('profile.googleAuthCopy')}
            onPress={copySecret}
            style={{ alignSelf: 'center' }}
          />
        </View>
        <View style={{ height: footerHeight }} />
      </SceneScaffold>
      <View
        onLayout={(event) => {
          const next = Math.round(event.nativeEvent.layout.height);
          setFooterHeight((current) => (current === next ? current : next));
        }}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          gap: edsPx(spacing['spacing-5']),
          paddingHorizontal: edsSceneContentInset(spacing),
          paddingBottom: insets.bottom + edsPx(spacing['spacing-4']),
          backgroundColor: edsPageCardBackground(colors),
        }}
      >
        <SceneText variant="bodySmallSecondary" style={{ textAlign: 'center' }}>
          {t('profile.googleAuthHint')}
        </SceneText>
        <EgDecorButton
          mode={mode}
          size="lg"
          figmaType="primary"
          label={t('profile.googleAuthVerify')}
          onPress={() => navigation.navigate('GoogleAuthenticatorPassword')}
          style={{ alignSelf: 'stretch' }}
          testID="google-authenticator-verify"
        />
      </View>
    </View>
  );
}