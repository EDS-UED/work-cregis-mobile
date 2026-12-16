import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Animated,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type KeyboardEvent,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgDecorButton, EgSymbolAction } from '@/eds/scene-buttons';
import { SHEETS_MAX_WIDTH } from '@/eds/sheets';
import { EgVerifySymbolRing } from '@/eds/verify';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

const GA_CODE_LENGTH = 6;

function GaCodeBoxes({ value, onPress }: { value: string; onPress: () => void }) {
  const { spacing, colors } = useEdsTheme();
  const cellMax = edsPx(spacing['spacing-12']);
  const gap = edsPx(spacing['spacing-2']);
  const [rowWidth, setRowWidth] = useState(0);
  const cell =
    rowWidth > 0
      ? Math.min(cellMax, (rowWidth - gap * (GA_CODE_LENGTH - 1)) / GA_CODE_LENGTH)
      : cellMax;
  const activeIndex = value.length < GA_CODE_LENGTH ? value.length : -1;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onLayout={(event) => setRowWidth(event.nativeEvent.layout.width)}
      style={{
        flexDirection: 'row',
        alignSelf: 'stretch',
        justifyContent: 'center',
        gap,
        minHeight: cell,
      }}
    >
      {Array.from({ length: GA_CODE_LENGTH }, (_, index) => {
        const digit = value[index];
        const active = index === activeIndex;
        return (
          <View
            key={index}
            style={{
              width: cell,
              height: cell,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: edsPx(spacing['radius-xs']),
              backgroundColor: String(colors['box-page-card']),
            }}
          >
            {digit ? (
              <SceneText variant="title">{digit}</SceneText>
            ) : active ? (
              <View
                style={{
                  width: edsPx(spacing['stroke-xl']),
                  height: edsPx(spacing['spacing-5']),
                  borderRadius: edsPx(spacing['radius-full']),
                  backgroundColor: String(colors['text-brand']),
                }}
              />
            ) : null}
          </View>
        );
      })}
    </Pressable>
  );
}

type GoogleAuthCodeDialogProps = {
  visible: boolean;
  testID?: string;
  onDismiss: () => void;
  onConfirm: () => void;
};

/** 居中的 6 位 Google 验证码。满 6 位后确定进入下一步。 */
export function GoogleAuthCodeDialog({
  visible,
  testID = 'login-ga-sheet',
  onDismiss,
  onConfirm,
}: GoogleAuthCodeDialogProps) {
  const { t } = useTranslation();
  const { mode, spacing, colors } = useEdsTheme();
  const gaInputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [gaCode, setGaCode] = useState('');
  const canPassGa = gaCode.length >= GA_CODE_LENGTH;
  const shiftY = useRef(new Animated.Value(0)).current;
  const cardRef = useRef<ComponentRef<typeof Animated.View>>(null);
  const cardBottomRef = useRef(0);
  const keyboardTopRef = useRef(0);
  const appliedLiftRef = useRef(0);
  const visibleRef = useRef(visible);
  const keyboardGap = edsPx(spacing['spacing-4']);
  visibleRef.current = visible;

  const placeAboveKeyboard = (duration: number) => {
    if (!visibleRef.current) {
      shiftY.setValue(0);
      return;
    }
    const keyboardTop = keyboardTopRef.current;
    const cardBottom = cardBottomRef.current;
    const lift =
      keyboardTop > 0 && cardBottom > 0 ? Math.max(0, cardBottom + keyboardGap - keyboardTop) : 0;
    appliedLiftRef.current = lift;
    Animated.timing(shiftY, {
      toValue: -lift,
      duration,
      useNativeDriver: true,
    }).start();
  };
  const placeAboveKeyboardRef = useRef(placeAboveKeyboard);
  placeAboveKeyboardRef.current = placeAboveKeyboard;

  useEffect(() => {
    if (visible) {
      setGaCode('');
      return;
    }
    cardBottomRef.current = 0;
    keyboardTopRef.current = 0;
    appliedLiftRef.current = 0;
    shiftY.setValue(0);
  }, [shiftY, visible]);

  useEffect(() => {
    const applyFrame = (event: KeyboardEvent, duration: number) => {
      const { height, screenY } = event.endCoordinates;
      keyboardTopRef.current = height > 0 ? screenY : 0;
      placeAboveKeyboardRef.current(duration);
    };
    if (Platform.OS === 'ios') {
      const frameSub = Keyboard.addListener('keyboardWillChangeFrame', (event) => {
        applyFrame(event, event.duration ?? 0);
      });
      const didShowSub = Keyboard.addListener('keyboardDidShow', (event) => {
        applyFrame(event, 0);
      });
      return () => {
        frameSub.remove();
        didShowSub.remove();
      };
    }
    const showSub = Keyboard.addListener('keyboardDidShow', (event) => applyFrame(event, 0));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      keyboardTopRef.current = 0;
      placeAboveKeyboardRef.current(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onDismiss}>
      <View style={[styles.gaHost, { paddingHorizontal: edsPx(spacing['spacing-5']) }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          onPress={onDismiss}
          style={[StyleSheet.absoluteFill, { backgroundColor: String(colors['material-same-black-weaken']) }]}
        />
        <Animated.View
          ref={cardRef}
          onLayout={() => {
            cardRef.current?.measureInWindow((_x, y, _width, height) => {
              const bottom = y + height + appliedLiftRef.current;
              if (bottom === cardBottomRef.current) return;
              cardBottomRef.current = bottom;
              placeAboveKeyboardRef.current(0);
            });
          }}
          style={{
            width: '100%',
            maxWidth: SHEETS_MAX_WIDTH,
            borderRadius: edsPx(spacing['radius-2xl']),
            backgroundColor: String(colors['box-flotation']),
            padding: edsPx(spacing['spacing-5']),
            gap: edsPx(spacing['spacing-4']),
            transform: [{ translateY: shiftY }],
          }}
          testID={testID}
        >
          <View
            style={{
              position: 'absolute',
              top: edsPx(spacing['spacing-4']),
              right: edsPx(spacing['spacing-4']),
              zIndex: 1,
            }}
          >
            <EgSymbolAction
              mode={mode}
              size="sm"
              tone="shallow"
              icon="eds-close"
              accessibilityLabel={t('common.close')}
              onPress={onDismiss}
            />
          </View>
          <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-4']) }}>
            <EgVerifySymbolRing state="idle" iconName="eds-google-authenticator-colorful" mode={mode} />
            <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-2']) }}>
              <SceneText variant="headline" style={{ textAlign: 'center' }}>
                {t('welcome.gaTitle')}
              </SceneText>
              <SceneText variant="bodySmallSecondary" style={{ textAlign: 'center' }}>
                {t('welcome.gaBody')}
              </SceneText>
            </View>
            <View style={{ alignSelf: 'stretch' }}>
              <GaCodeBoxes value={gaCode} onPress={() => gaInputRef.current?.focus()} />
              <TextInput
                ref={gaInputRef}
                value={gaCode}
                autoFocus
                caretHidden
                keyboardType="number-pad"
                maxLength={GA_CODE_LENGTH}
                textContentType="oneTimeCode"
                accessibilityLabel={t('welcome.gaTitle')}
                onChangeText={(text) => setGaCode(text.replace(/\D/g, '').slice(0, GA_CODE_LENGTH))}
                style={{
                  position: 'absolute',
                  width: edsPx(spacing['spacing-025']),
                  height: edsPx(spacing['spacing-025']),
                  opacity: 0,
                }}
                testID={`${testID}-code`}
              />
            </View>
          </View>
          <EgDecorButton
            label={t('welcome.gaConfirm')}
            mode={mode}
            size="lg"
            figmaType="primary"
            disabled={!canPassGa}
            accessibilityLabel={t('welcome.gaConfirm')}
            onPress={() => {
              if (!canPassGa) return;
              onConfirm();
            }}
            style={{ alignSelf: 'stretch' }}
            testID={`${testID}-confirm`}
          />
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  gaHost: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
