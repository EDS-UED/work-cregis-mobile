import { useState } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NavigationProp, RouteProp } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { EgDataList, EgDataListRow, getEgDataListRowLayout } from '@/eds/data-list';
import { EgInput } from '@/eds/input';
import { EgSymbol } from '@/eds/profile-icons';
import { EgDecorButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { emailLooksValid } from '@/scenes/welcome/emailLooksValid';
import type { AuthStackParamList } from '@/navigation/types';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { useHomeStore } from '@/store';
import { edsPx, edsSceneContentInset } from '@/utils/edsTheme';

/** 2–20 位中英文、数字、连字符或下划线。 */
const NICKNAME_PATTERN = /^[\u4e00-\u9fffA-Za-z0-9_-]{2,20}$/;

const EMAIL_DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com', '163.com', 'qq.com'] as const;

function emailSuggestions(value: string): string[] {
  const at = value.indexOf('@');
  if (at <= 0) return [];
  const local = value.slice(0, at);
  const typedDomain = value.slice(at + 1).toLowerCase();
  return EMAIL_DOMAINS.filter((domain) => domain.startsWith(typedDomain) && domain !== typedDomain).map(
    (domain) => `${local}@${domain}`,
  );
}

/** 邮箱。开始走注册标题；登录走「登录到Cregis」。 */
export function SignInEmailScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, 'SignInEmail' | 'LoginEmail'>>();
  const isLogin = route.name === 'LoginEmail';
  const insets = useSafeAreaInsets();
  const { mode, spacing, colors } = useEdsTheme();
  const [email, setEmail] = useState('');
  const setUserDisplayName = useHomeStore((state) => state.setUserDisplayName);
  const [nickname, setNickname] = useState('');
  const trimmed = email.trim();
  const nicknameTrimmed = nickname.trim();
  const emailValid = emailLooksValid(email);
  const emailInvalid = email.length > 0 && !emailValid;
  const canContinue = emailValid && (isLogin || NICKNAME_PATTERN.test(nicknameTrimmed));
  const suggestions = emailSuggestions(trimmed);
  const continueLabel = t('welcome.emailContinue');
  const buttonHeight = edsPx(spacing['button-lg']);
  const dockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const fieldInset = edsSceneContentInset(spacing);

  const continueFromEmail = () => {
    if (!canContinue) return;
    if (isLogin) {
      navigation.navigate('SignInCode', { email: trimmed, login: true });
      return;
    }
    setUserDisplayName(nicknameTrimmed);
    navigation.navigate('SignInCode', { email: trimmed });
  };

  return (
    <>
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
            onPress={continueFromEmail}
            style={{ alignSelf: 'stretch' }}
            testID="sign-in-email-continue"
          />
        </View>
      }
    >
      <View
        style={{
          gap: edsPx(spacing['spacing-5']),
          paddingTop: isLogin ? edsPx(spacing['spacing-5']) : edsPx(spacing['spacing-16']),
          overflow: 'visible',
        }}
      >
        <SceneText variant="title">{t(isLogin ? 'welcome.loginTitle' : 'welcome.emailTitle')}</SceneText>
        <View style={{ gap: edsPx(spacing['spacing-2']), zIndex: 1, overflow: 'visible' }}>
          <View style={{ position: 'relative', overflow: 'visible' }}>
            <EgInput
              mode={mode}
              size="xl"
              value={email}
              autoFocus
              placeholder={t('welcome.emailPlaceholder')}
              onChangeText={setEmail}
              accessibilityLabel={t(isLogin ? 'welcome.loginTitle' : 'welcome.emailTitle')}
              testID="sign-in-email-input"
            />
            {suggestions.length > 0 ? (
              <View
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  marginTop: edsPx(spacing['spacing-1']),
                  zIndex: 1,
                  elevation: 1,
                  borderRadius: edsPx(spacing['radius-md']),
                  backgroundColor: String(colors['box-flotation']),
                  boxShadow: `0 ${edsPx(spacing['depth-md'])}px ${edsPx(spacing['blur-md'])}px 0 ${String(colors['effect-vulvar-deep'])}`,
                }}
              >
                <View style={{ overflow: 'hidden', borderRadius: edsPx(spacing['radius-md']) }}>
                  <EgDataList
                    sceneContentInset={0}
                    rowGap={0}
                    accessibilityLabel={t('welcome.emailTitle')}
                  >
                    {suggestions.map((suggestion) => (
                      <EgDataListRow
                        key={suggestion}
                        mode={mode}
                        layout={{
                          ...getEgDataListRowLayout(0),
                          marginH: 0,
                          borderRadius: 0,
                          slack: 0,
                        }}
                        onPress={() => setEmail(suggestion)}
                        accessibilityLabel={suggestion}
                      >
                        <SceneText variant="body">{suggestion}</SceneText>
                      </EgDataListRow>
                    ))}
                  </EgDataList>
                </View>
              </View>
            ) : null}
          </View>
          {emailInvalid ? (
            <SceneText
              variant="bodySmall"
              style={{ color: String(colors['status-danger']) }}
              accessibilityLiveRegion="polite"
              testID="sign-in-email-error"
            >
              {t('welcome.emailInvalid')}
            </SceneText>
          ) : null}
        </View>
        {isLogin ? null : (
          <View style={{ gap: edsPx(spacing['spacing-5']), zIndex: 0 }}>
            <SceneText variant="title">{t('welcome.nicknameTitle')}</SceneText>
            <View style={{ gap: edsPx(spacing['spacing-2']) }}>
              <EgInput
                mode={mode}
                size="xl"
                value={nickname}
                placeholder={t('welcome.nicknamePlaceholder')}
                onChangeText={setNickname}
                accessibilityLabel={t('welcome.nicknameTitle')}
                testID="sign-in-nickname-input"
              />
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: edsPx(spacing['spacing-1']),
                }}
              >
                <EgSymbol name="eds-information" mode={mode} size="sm" strokeColorToken="text-base-tertiary" />
                <SceneText variant="bodySmallSecondary">{t('welcome.nicknameHint')}</SceneText>
              </View>
            </View>
          </View>
        )}
      </View>
    </SceneScaffold>
    </>
  );
}
