import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { FullWindowOverlay } from 'react-native-screens';

import { EgToast, EG_TOAST_DEFAULT_DWELL_MS, resolveFloatMotionTokens } from '@/eds/feedback';
import { EgInput } from '@/eds/input';
import { EgDecorButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';
import { SceneText } from '@/scenes/shared/SceneText';
import { useHomeStore } from '@/store';
import { edsPx } from '@/utils/edsTheme';
import { maskEmail } from '@/utils/maskEmail';

const RESEND_SECONDS = 60;
const CODE_LENGTH = 6;

function normalizeCode(text: string): string {
  return text.replace(/\D/g, '').slice(0, CODE_LENGTH);
}

function fieldTrailing(trailing: ReactNode) {
  return { trailing } as object;
}

/** 输入框内右侧动作。EgLink 会把自己钉在行顶，文字会冒出灰底。 */
function FieldTrailingLabel({
  label,
  tone,
  onPress,
  testID,
}: {
  label: string;
  tone: 'brand' | 'secondary';
  onPress?: () => void;
  testID?: string;
}) {
  const { colors, spacing } = useEdsTheme();
  const color = String(tone === 'brand' ? colors['text-brand'] : colors['text-base-tertiary']);
  const text = (
    <SceneText variant="bodySmallSemibold" style={{ color }}>
      {label}
    </SceneText>
  );
  if (!onPress) {
    return (
      <View style={{ alignSelf: 'center', flexShrink: 0 }} testID={testID}>
        {text}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={edsPx(spacing['spacing-2'])}
      onPress={onPress}
      style={{ alignSelf: 'center', flexShrink: 0 }}
      testID={testID}
    >
      {text}
    </Pressable>
  );
}

/** 根吐司会被 Sheet 盖住，这里把 EgToast 叠在 Sheet 之上。 */
function SentToast({
  visible,
  label,
  onDwellEnd,
}: {
  visible: boolean;
  label: string;
  onDwellEnd: () => void;
}) {
  const { mode } = useEdsTheme();
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      return;
    }
    const timer = setTimeout(() => setMounted(false), resolveFloatMotionTokens().opacityDurationMs);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible && !mounted) return null;

  const toast = (
    <EgToast
      overlay={Platform.OS === 'ios'}
      visible={visible}
      mode={mode}
      label={label}
      dwellDurationMs={EG_TOAST_DEFAULT_DWELL_MS}
      onDwellEnd={onDwellEnd}
      testID="address-mfa-sent"
    />
  );

  if (Platform.OS === 'ios') {
    return (
      <FullWindowOverlay>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {toast}
        </View>
      </FullWindowOverlay>
    );
  }

  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1, alignItems: 'center' }}
    >
      {toast}
    </View>
  );
}

/** 黑白名单保存 · 邮箱验证码与谷歌验证码在同一张 Sheet 内完成。 */
export function AddressMfaSheet({
  visible,
  onClose,
  onVerified,
}: {
  visible: boolean;
  onClose: () => void;
  onVerified: () => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing, colors } = useEdsTheme();
  const accountEmail = useHomeStore((state) => state.accountEmail);
  const [emailCode, setEmailCode] = useState('');
  const [googleCode, setGoogleCode] = useState('');
  const [emailInvalid, setEmailInvalid] = useState(false);
  const [googleInvalid, setGoogleInvalid] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [sentVisible, setSentVisible] = useState(false);
  const verifiedRef = useRef(false);
  const sentLabel = t('home.addressMfaSent');
  const hideSent = useCallback(() => setSentVisible(false), []);
  const confirmLabel = t('profile.identitySentConfirm');
  const placeholder = t('profile.identityPhonePlaceholder');
  const emailLabel = t('home.addressMfaEmailCode');
  const googleLabel = t('home.addressMfaGoogleCode');
  const canConfirm = emailCode.length > 0 && googleCode.length > 0;
  const invalidLabel = t('home.addressMfaCodeInvalid');
  const invalidStyle = { color: String(colors['status-danger']) };

  useEffect(() => {
    if (!visible) return;
    verifiedRef.current = false;
    setSeconds(RESEND_SECONDS);
    setSentVisible(true);
    const timer = setInterval(() => {
      setSeconds((current) => (current <= 1 ? 0 : current - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [visible]);

  const resendEmailCode = () => {
    setSeconds(RESEND_SECONDS);
    setSentVisible(true);
  };

  const changeEmailCode = (text: string) => {
    setEmailCode(normalizeCode(text));
    setEmailInvalid(false);
  };

  const changeGoogleCode = (text: string) => {
    setGoogleCode(normalizeCode(text));
    setGoogleInvalid(false);
  };

  const pasteGoogleCode = () => {
    void Clipboard.getStringAsync().then((value) => {
      const next = normalizeCode(value);
      if (next) changeGoogleCode(next);
    });
  };

  const confirm = () => {
    if (!canConfirm) return;
    const emailOk = isCregisMockTradePassword(emailCode);
    const googleOk = isCregisMockTradePassword(googleCode);
    setEmailInvalid(!emailOk);
    setGoogleInvalid(!googleOk);
    if (!emailOk || !googleOk) return;
    verifiedRef.current = true;
    Keyboard.dismiss();
    onClose();
  };

  const handleDismiss = () => {
    const verified = verifiedRef.current;
    verifiedRef.current = false;
    setEmailCode('');
    setGoogleCode('');
    setEmailInvalid(false);
    setGoogleInvalid(false);
    setSentVisible(false);
    onClose();
    if (verified) onVerified();
  };

  const emailTrailing =
    seconds > 0 ? (
      <FieldTrailingLabel
        label={t('home.addressMfaEmailResend', { seconds })}
        tone="secondary"
        testID="address-mfa-countdown"
      />
    ) : (
      <FieldTrailingLabel
        label={t('home.addressMfaEmailResendAction')}
        tone="brand"
        onPress={resendEmailCode}
        testID="address-mfa-resend"
      />
    );

  return (
    <EgSheets
      visible={visible}
      onDismiss={handleDismiss}
      mode={mode}
      {...cregisEgSheetsScrollEdgeProps}
      detents={['large']}
      initialDetent="large"
      showTitle={false}
      showLeft={false}
      showRight={false}
      showDragIndicator
      dismissible
      showActions
      testID="address-mfa-sheet"
      actions={
        <EgDecorButton
          label={confirmLabel}
          mode={mode}
          size="lg"
          figmaType="primary"
          disabled={!canConfirm}
          accessibilityLabel={confirmLabel}
          onPress={confirm}
          style={{ alignSelf: 'stretch' }}
          testID="address-mfa-confirm"
        />
      }
    >
      <SentToast visible={visible && sentVisible} label={sentLabel} onDwellEnd={hideSent} />
      <View style={{ gap: edsPx(spacing['spacing-8']) }}>
        <View style={{ gap: edsPx(spacing['spacing-2']) }}>
          <SceneText variant="display">{t('home.addressMfaTitle')}</SceneText>
          <SceneText variant="secondary">{t('home.addressMfaBody')}</SceneText>
        </View>
        <View style={{ gap: edsPx(spacing['spacing-2']) }}>
          <SceneText variant="bodyMediumStrong">{emailLabel}</SceneText>
          <EgInput
            {...fieldTrailing(emailTrailing)}
            mode={mode}
            value={emailCode}
            placeholder={placeholder}
            showClear={false}
            keyboardType="number-pad"
            accessibilityLabel={emailLabel}
            onChangeText={changeEmailCode}
            testID="address-mfa-email-code"
          />
          {emailInvalid ? (
            <SceneText
              variant="bodySmall"
              style={invalidStyle}
              accessibilityLiveRegion="polite"
              testID="address-mfa-email-error"
            >
              {invalidLabel}
            </SceneText>
          ) : null}
          <SceneText variant="bodySmallTertiary">
            {t('home.addressMfaEmailSent', { email: maskEmail(accountEmail) })}
          </SceneText>
        </View>
        <View style={{ gap: edsPx(spacing['spacing-2']) }}>
          <SceneText variant="bodyMediumStrong">{googleLabel}</SceneText>
          <EgInput
            {...fieldTrailing(
              <FieldTrailingLabel
                label={t('home.addressMfaPaste')}
                tone="brand"
                onPress={pasteGoogleCode}
                testID="address-mfa-paste"
              />,
            )}
            mode={mode}
            value={googleCode}
            placeholder={placeholder}
            showClear={false}
            keyboardType="number-pad"
            accessibilityLabel={googleLabel}
            onChangeText={changeGoogleCode}
            testID="address-mfa-google-code"
          />
          {googleInvalid ? (
            <SceneText
              variant="bodySmall"
              style={invalidStyle}
              accessibilityLiveRegion="polite"
              testID="address-mfa-google-error"
            >
              {invalidLabel}
            </SceneText>
          ) : null}
        </View>
      </View>
    </EgSheets>
  );
}
