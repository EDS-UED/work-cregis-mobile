import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NavigationProp } from '@react-navigation/native';
import { useHeaderHeight } from '@react-navigation/elements';
import Constants from 'expo-constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { EgAvatar } from '@/eds/button-glass';
import { EgDataList, EgDataListRow } from '@/eds/data-list';
import { EgSymbol } from '@/eds/profile-icons';
import { EgDecorButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { AuthStackParamList } from '@/navigation/types';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import {
  useAccountEmail,
  useHomeUserAvatarColorIndex,
  useHomeUserAvatarSource,
  useHomeUserDisplayName,
} from '@/scenes/shared/homeUserIdentity';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { GoogleAuthCodeDialog } from '@/scenes/welcome/GoogleAuthCodeDialog';
import { useAuthStore, useHomeStore } from '@/store';
import { edsNavContentGap, edsPx, edsSceneContentInset } from '@/utils/edsTheme';
import { maskEmail } from '@/utils/maskEmail';

type SavedLoginAccount = {
  name: string;
  email: string;
  avatarColorIndex: number;
};

/** 本机已登录过的账户。姓名与邮箱是数据，不走文案。 */
const SAVED_LOGIN_ACCOUNTS: SavedLoginAccount[] = [
  { name: 'Alex Mah', email: 'testo@gmail.com', avatarColorIndex: 1 },
  { name: 'jojo', email: 'jojo@cregis.io', avatarColorIndex: 3 },
  { name: 'Maya Chen', email: 'maya.chen@cregis.io', avatarColorIndex: 5 },
];

function AccountSwitchSheet({
  visible,
  currentEmail,
  onDismiss,
  onSelected,
  onLoginOther,
}: {
  visible: boolean;
  currentEmail: string;
  onDismiss: () => void;
  onSelected: () => void;
  onLoginOther: () => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const switchLoginAccount = useHomeStore((state) => state.switchLoginAccount);
  const layout = getDataListRowLayout(spacing);
  const mediaGap = edsPx(spacing['spacing-3']);
  const loginOtherLabel = t('welcome.loginOtherAccount');

  if (!visible) {
    return null;
  }

  return (
    <EgSheets
      visible
      onDismiss={onDismiss}
      mode={mode}
      detents={['adaptive']}
      initialDetent="adaptive"
      title={t('welcome.switchAccount')}
      showTitle
      showLeft={false}
      showRight={false}
      dismissible
      {...cregisEgSheetsScrollEdgeProps}
      showActions
      actions={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={loginOtherLabel}
          onPress={onLoginOther}
          style={{ alignSelf: 'center' }}
          testID="account-switch-other"
        >
          <SceneText variant="bodySmallSecondary">{loginOtherLabel}</SceneText>
        </Pressable>
      }
      testID="account-switch-sheet"
    >
      <EgDataList sceneContentInset={edsSceneContentInset(spacing)} rowGap={edsPx(spacing['spacing-1'])}>
        {SAVED_LOGIN_ACCOUNTS.map((account) => {
          const selected = account.email === currentEmail;
          return (
            <EgDataListRow
              key={account.email}
              mode={mode}
              accessibilityLabel={account.name}
              onPress={() => {
                switchLoginAccount(account);
                onSelected();
              }}
              axis="row"
              gap={mediaGap}
              layout={layout}
              testID={`account-switch-${account.email}`}
            >
              <EgAvatar
                name={account.name}
                size="3xl"
                colorIndex={account.avatarColorIndex}
                accessibilityLabel={account.name}
              />
              <View style={{ flex: 1, minWidth: 0, gap: edsPx(spacing['spacing-05']) }}>
                <SceneText variant="bodySemibold" numberOfLines={1}>
                  {account.name}
                </SceneText>
                <SceneText variant="bodySmallSecondary" numberOfLines={1}>
                  {maskEmail(account.email)}
                </SceneText>
              </View>
              {selected ? (
                <EgSymbol
                  name="eds-enable-fill"
                  mode={mode}
                  size="md"
                  strokeColorToken="material-decor"
                  accessibilityLabel=""
                />
              ) : null}
            </EgDataListRow>
          );
        })}
      </EgDataList>
    </EgSheets>
  );
}

/** 登出后的已有账户登录页。登录只校验 Google 验证码，创建账户进入注册。 */
export function AccountLoginScene() {
  const { t } = useTranslation();
  const { spacing, colors, typography } = useEdsTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const enterApp = useAuthStore((state) => state.enterApp);
  const [gaOpen, setGaOpen] = useState(false);
  const [switchOpen, setSwitchOpen] = useState(false);
  /** 选中账户后先卸下 Sheet，下一帧再打开验证码。同一帧 present 第二个 Modal，iOS 不会显示。 */
  const openGaAfterSwitch = useRef(false);
  useEffect(() => {
    if (switchOpen || !openGaAfterSwitch.current) return;
    openGaAfterSwitch.current = false;
    setGaOpen(true);
  }, [switchOpen]);
  const displayName = useHomeUserDisplayName();
  const accountEmail = useAccountEmail();
  const avatarColorIndex = useHomeUserAvatarColorIndex();
  const avatarSource = useHomeUserAvatarSource();
  const maskedEmail = maskEmail(accountEmail);
  const appVersion = Constants.expoConfig?.version ?? '';
  const logInLabel = t('welcome.logIn');
  const createAccountLabel = t('welcome.createAccount');
  const switchAccountLabel = t('welcome.switchAccount');
  const avatarPx = edsPx(spacing['avatar-5xl']);
  const portraitPx = edsPx(spacing['spacing-20']) + edsPx(spacing['spacing-10']);
  const portraitScale = portraitPx / avatarPx;
  const buttonHeight = edsPx(spacing['button-md']);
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
    <>
    <SceneScaffold
      title=""
      showNavTitle={false}
      contentPaddingBottom={chromeHeight}
      bodyScrollOverlay={
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: chromeHeight,
            left: 0,
            alignItems: 'center',
            paddingTop: headerHeight + edsNavContentGap(spacing) + edsPx(spacing['spacing-16']),
          }}
        >
          <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-5']) }}>
            <View
              style={{
                width: portraitPx,
                height: portraitPx,
                borderRadius: edsPx(spacing['radius-full']),
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View style={{ transform: [{ scale: portraitScale }] }}>
                <EgAvatar
                  name={displayName}
                  size="5xl"
                  colorIndex={avatarColorIndex}
                  source={avatarSource}
                  accessibilityLabel={displayName}
                />
              </View>
            </View>
            <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-1']) }}>
              <SceneText variant="title" style={{ textAlign: 'center' }}>
                {displayName}
              </SceneText>
              <SceneText variant="bodySmallSecondary" style={{ textAlign: 'center' }}>
                {maskedEmail}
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
            paddingBottom: dockBottom,
          }}
        >
          <EgDecorButton
            label={logInLabel}
            mode="light"
            size="md"
            figmaType="primary"
            accessibilityLabel={logInLabel}
            onPress={() => setGaOpen(true)}
            style={{ alignSelf: 'center' }}
            testID="account-login"
          />
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: edsPx(spacing['spacing-3']),
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={createAccountLabel}
              onPress={() => navigation.navigate('SignInEmail')}
              testID="account-login-create"
            >
              <SceneText variant="bodySmallSecondary">{createAccountLabel}</SceneText>
            </Pressable>
            <View
              style={{
                width: edsPx(spacing['stroke-md']),
                height: edsPx(spacing['spacing-4']),
                backgroundColor: String(colors['stroke-divider']),
              }}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={switchAccountLabel}
              onPress={() => setSwitchOpen(true)}
              testID="account-login-switch"
            >
              <SceneText variant="bodySmallSecondary">{switchAccountLabel}</SceneText>
            </Pressable>
          </View>
          {appVersion ? (
            <SceneText variant="bodySmallSecondary" style={{ textAlign: 'center' }}>
              {t('welcome.version', { version: appVersion })}
            </SceneText>
          ) : null}
        </View>
      }
    />
    {switchOpen ? (
      <AccountSwitchSheet
        visible
        currentEmail={accountEmail}
        onDismiss={() => setSwitchOpen(false)}
        onSelected={() => {
          openGaAfterSwitch.current = true;
          setSwitchOpen(false);
        }}
        onLoginOther={() => {
          openGaAfterSwitch.current = false;
          setSwitchOpen(false);
          navigation.navigate('LoginEmail');
        }}
      />
    ) : null}
    <GoogleAuthCodeDialog
      visible={gaOpen}
      testID="account-login-ga"
      onDismiss={() => setGaOpen(false)}
      onConfirm={() => {
        setGaOpen(false);
        enterApp();
      }}
    />
    </>
  );
}
