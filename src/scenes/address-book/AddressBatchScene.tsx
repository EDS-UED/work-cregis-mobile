import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FullWindowOverlay } from 'react-native-screens';

import { EgDivider, EgSymbol } from '@/eds/home-ui';
import { EgInput } from '@/eds/input';
import { EgTag } from '@/eds/tag';
import { EgLink } from '@/eds/link-button';
import {
  egNavBarNativeStackHeaderGlassItem,
  shouldUseEgNavBarNativeStack,
} from '@/eds/nav-bar';
import { EgDecorButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { useAddressAddFlow } from '@/scenes/address-book/addressAddFlow';
import { AddressFlowNotice } from '@/scenes/address-book/AddressFlowNotice';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { useHomeStore } from '@/store';
import { edsPx } from '@/utils/edsTheme';
import { maskEmail } from '@/utils/maskEmail';

const RESEND_SECONDS = 60;
const NOTICE_MS = 2000;

function fieldTrailing(trailing: ReactNode) {
  return { trailing } as object;
}

/** 输入框内右侧动作。EgLink 会把自己钉在行顶，文字会冒出灰底。 */
function FieldTrailingLabel({
  label,
  tone,
  onPress,
}: {
  label: string;
  tone: 'brand' | 'secondary';
  onPress?: () => void;
}) {
  const { colors } = useEdsTheme();
  const color = String(tone === 'brand' ? colors['text-brand'] : colors['text-base-tertiary']);
  const text = (
    <SceneText variant="bodySmall" style={{ color }}>
      {label}
    </SceneText>
  );
  if (!onPress) {
    return <View style={{ alignSelf: 'center', flexShrink: 0 }}>{text}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{ alignSelf: 'center', flexShrink: 0 }}
    >
      {text}
    </Pressable>
  );
}

function shortenAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

export function AddressBatchScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList>>();
  const { mode, spacing } = useEdsTheme();
  const insets = useSafeAreaInsets();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const list = useAddressAddFlow((state) => state.list);
  const token = useAddressAddFlow((state) => state.token);
  const drafts = useAddressAddFlow((state) => state.drafts);
  const removeDraft = useAddressAddFlow((state) => state.removeDraft);
  const confirm = useAddressAddFlow((state) => state.confirm);
  const cancel = useAddressAddFlow((state) => state.cancel);
  const title = t(list === 'blacklist' ? 'home.blacklist' : 'home.whitelist');
  const addLabel = t('home.add');
  const cancelLabel = t('profile.identityExitCancel');
  const saveLabel = t('home.quickServiceSave');
  const buttonHeight = edsPx(spacing['button-lg']);
  const dockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const iconPx = edsPx(spacing['symbol-sm']);
  const accountEmail = useHomeStore((state) => state.accountEmail);
  const [mfaOpen, setMfaOpen] = useState(false);
  const [emailCode, setEmailCode] = useState('');
  const [googleCode, setGoogleCode] = useState('');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [sentTick, setSentTick] = useState(0);
  const [sentVisible, setSentVisible] = useState(false);
  const confirmLabel = t('profile.identitySentConfirm');
  const placeholder = t('profile.identityPhonePlaceholder');
  const canPassMfa = emailCode.trim().length > 0 && googleCode.trim().length > 0;

  const leave = (commit: boolean) => {
    if (commit) confirm();
    else cancel();
    navigation.navigate('Whitelist');
  };

  useEffect(() => {
    if (!mfaOpen) return;
    const timer = setInterval(() => {
      setSeconds((current) => (current <= 1 ? 0 : current - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [mfaOpen]);

  useEffect(() => {
    if (sentTick === 0) return;
    setSentVisible(true);
    const timer = setTimeout(() => setSentVisible(false), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [sentTick]);

  const openMfa = () => {
    setMfaOpen(true);
    setSeconds(RESEND_SECONDS);
    setSentTick((current) => current + 1);
  };

  const resendEmailCode = () => {
    setSeconds(RESEND_SECONDS);
    setSentTick((current) => current + 1);
  };

  useLayoutEffect(() => {
    if (!nativeNavBar) return;
    navigation.setOptions({
      headerBackVisible: false,
      unstable_headerLeftItems: () => [
        egNavBarNativeStackHeaderGlassItem(
          <EgLink
            mode={mode}
            size="md"
            label={cancelLabel}
            accessibilityLabel={cancelLabel}
            onPress={() => leave(false)}
          />,
        ),
      ],
      unstable_headerRightItems: () => [
        egNavBarNativeStackHeaderGlassItem(
          <EgLink
            mode={mode}
            size="md"
            label={addLabel}
            accessibilityLabel={addLabel}
            onPress={() => navigation.push('AddressEntry')}
          />,
        ),
      ],
    } as Parameters<NavigationProp<HomeStackParamList>['setOptions']>[0]);
  }, [addLabel, cancelLabel, mode, nativeNavBar, navigation]);

  const resendAction = t('home.addressMfaEmailResendAction');
  const pasteLabel = t('home.addressMfaPaste');
  const emailTrailing =
    seconds > 0 ? (
      <FieldTrailingLabel label={t('home.addressMfaEmailResend', { seconds })} tone="secondary" />
    ) : (
      <FieldTrailingLabel label={resendAction} tone="brand" onPress={resendEmailCode} />
    );

  return (
    <View style={{ flex: 1 }}>
    <SceneScaffold
      title={title}
      showNavBack={false}
      showNavTitle
      customHeaderTitle={() => (
        <View style={{ alignItems: 'center' }}>
          <SceneText variant="bodyMediumStrong">{title}</SceneText>
          {token ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: edsPx(spacing['spacing-1']),
              }}
            >
              {token.cryptoSymbol ? (
                <EgSymbol
                  name={token.cryptoSymbol}
                  mode={mode}
                  displayPx={iconPx}
                  accessibilityLabel={token.symbol}
                />
              ) : null}
              <SceneText variant="footnote">{token.subtitle}</SceneText>
            </View>
          ) : null}
        </View>
      )}
      overlayNavTrailing={
        nativeNavBar ? undefined : (
          <EgLink
            mode={mode}
            size="md"
            label={addLabel}
            accessibilityLabel={addLabel}
            onPress={() => navigation.push('AddressEntry')}
          />
        )
      }
      contentPaddingBottom={buttonHeight + edsPx(spacing['spacing-5'])}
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
            label={saveLabel}
            mode={mode}
            size="lg"
            figmaType="primary"
            disabled={drafts.length === 0}
            accessibilityLabel={saveLabel}
            onPress={openMfa}
            style={{ alignSelf: 'stretch' }}
          />
        </View>
      }
    >
      <View style={{ gap: edsPx(spacing['spacing-3']) }}>
        {nativeNavBar ? null : (
          <EgLink
            mode={mode}
            size="md"
            label={cancelLabel}
            accessibilityLabel={cancelLabel}
            onPress={() => leave(false)}
          />
        )}
        {drafts.map((draft, index) => (
          <View
            key={draft.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              alignSelf: 'stretch',
              minWidth: 0,
              gap: edsPx(spacing['spacing-2']),
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('home.whitelistDelete')}
              onPress={() => removeDraft(draft.id)}
            >
              <EgSymbol
                name="eds-disable-fill"
                mode={mode}
                displayPx={edsPx(spacing['spacing-6'])}
                fillTone="primary"
                strokeColorToken="status-danger"
                accessibilityLabel=""
              />
            </Pressable>
            <SceneText variant="bodySemibold">{`#${index + 1}`}</SceneText>
            <EgTag
              family="system"
              variant="stroke-subtle"
              size="sm"
              rowAlign
              mode={mode}
              label={`(${draft.alias})`}
              accessibilityLabel={draft.alias}
            />
            <SceneText variant="bodySmall" numberOfLines={1} style={{ flex: 1, minWidth: 0 }}>
              {shortenAddress(draft.address)}
            </SceneText>
          </View>
        ))}
        {drafts.length === 0 ? null : <EgDivider variant="module" mode={mode} />}
      </View>
    </SceneScaffold>
    {mfaOpen ? (
    <EgSheets
      visible
      onDismiss={() => setMfaOpen(false)}
      mode={mode}
      detents={['adaptive']}
      initialDetent="adaptive"
      showTitle={false}
      showLeft={false}
      showRight={false}
      dismissible
      {...cregisEgSheetsScrollEdgeProps}
      testID="address-mfa-sheet"
      actions={
        <EgDecorButton
          label={confirmLabel}
          mode={mode}
          size="lg"
          figmaType="primary"
          disabled={!canPassMfa}
          accessibilityLabel={confirmLabel}
          onPress={() => {
            if (!canPassMfa) return;
            setMfaOpen(false);
            leave(true);
          }}
          style={{ alignSelf: 'stretch' }}
        />
      }
    >
      <View style={{ gap: edsPx(spacing['spacing-5']) }}>
        <View style={{ gap: edsPx(spacing['spacing-2']) }}>
          <SceneText variant="headline">{t('home.addressMfaTitle')}</SceneText>
          <SceneText variant="bodySmallSecondary">{t('home.addressMfaBody')}</SceneText>
        </View>
        <View style={{ gap: edsPx(spacing['spacing-2']) }}>
          <SceneText variant="bodyMediumStrong">{t('home.addressMfaEmailCode')}</SceneText>
          <EgInput
            {...fieldTrailing(emailTrailing)}
            mode={mode}
            value={emailCode}
            placeholder={placeholder}
            showClear={false}
            accessibilityLabel={t('home.addressMfaEmailCode')}
            onChangeText={setEmailCode}
          />
          <SceneText variant="bodySmallSecondary">
            {t('home.addressMfaEmailSent', { email: maskEmail(accountEmail) })}
          </SceneText>
        </View>
        <View style={{ gap: edsPx(spacing['spacing-2']) }}>
          <SceneText variant="bodyMediumStrong">{t('home.addressMfaGoogleCode')}</SceneText>
          <EgInput
            {...fieldTrailing(
              <FieldTrailingLabel
                label={pasteLabel}
                tone="brand"
                onPress={() => {
                  void Clipboard.getStringAsync().then((value) => {
                    const next = value.trim();
                    if (next) setGoogleCode(next);
                  });
                }}
              />,
            )}
            mode={mode}
            value={googleCode}
            placeholder={placeholder}
            showClear={false}
            accessibilityLabel={t('home.addressMfaGoogleCode')}
            onChangeText={setGoogleCode}
          />
        </View>
      </View>
    </EgSheets>
    ) : null}
    {sentVisible && mfaOpen ? (
      <FullWindowOverlay>
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            top: insets.top,
            left: 0,
            right: 0,
            alignItems: 'center',
          }}
        >
          <View pointerEvents="none">
            <AddressFlowNotice kind="pill" label={t('home.addressMfaSent')} />
          </View>
        </View>
      </FullWindowOverlay>
    ) : null}
    </View>
  );
}
