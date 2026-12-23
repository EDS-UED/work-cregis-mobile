import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  EgStatusCard,
  EgToast,
  EG_STATUS_CARD_DEFAULT_DWELL_MS,
  EG_TOAST_DEFAULT_DWELL_MS,
  resolveFloatMotionTokens,
} from '@/eds/feedback';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  useCregisToastStore,
  type CregisOverlayFeedbackVariant,
} from '@/store/useCregisToastStore';

/** 与 float 出场 timing 一致，略加余量给 spring 收尾。 */
const overlayExitMs = resolveFloatMotionTokens().opacityDurationMs + 120;

/**
 * App 根浮层反馈 — Showcase `toast-demo` / `status-card-demo`：
 * 保持挂载 · `visible` false→true 触发 float 入场 · 停留结束先出场再清 store。
 */
export function CregisAppToast() {
  const { mode } = useEdsTheme();
  const variant = useCregisToastStore((state) => state.variant);
  const message = useCregisToastStore((state) => state.message);
  const hide = useCregisToastStore((state) => state.hide);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [activeVariant, setActiveVariant] = useState<CregisOverlayFeedbackVariant | null>(null);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const enterFrame = useRef<number | null>(null);

  useEffect(() => {
    if (message == null || variant == null) {
      return;
    }
    if (exitTimer.current != null) {
      clearTimeout(exitTimer.current);
      exitTimer.current = null;
    }
    if (enterFrame.current != null) {
      cancelAnimationFrame(enterFrame.current);
      enterFrame.current = null;
    }
    setLabel(message);
    setActiveVariant(variant);
    setVisible(false);
    enterFrame.current = requestAnimationFrame(() => {
      enterFrame.current = null;
      setVisible(true);
    });
  }, [message, variant]);

  useEffect(
    () => () => {
      if (exitTimer.current != null) {
        clearTimeout(exitTimer.current);
      }
      if (enterFrame.current != null) {
        cancelAnimationFrame(enterFrame.current);
      }
    },
    [],
  );

  const clearAfterExit = useCallback(() => {
    if (exitTimer.current != null) {
      clearTimeout(exitTimer.current);
    }
    exitTimer.current = setTimeout(() => {
      exitTimer.current = null;
      setLabel(null);
      setActiveVariant(null);
      hide();
    }, overlayExitMs);
  }, [hide]);

  const handleDwellEnd = useCallback(() => {
    setVisible(false);
    clearAfterExit();
  }, [clearAfterExit]);

  const showOverlay = visible && label != null && activeVariant != null;

  return (
    <View pointerEvents="box-none" style={styles.host}>
      {activeVariant === 'status-card' ? (
        <EgStatusCard
          overlay
          visible={showOverlay}
          mode={mode}
          label={label ?? ''}
          dwellDurationMs={EG_STATUS_CARD_DEFAULT_DWELL_MS}
          onDwellEnd={handleDwellEnd}
        />
      ) : (
        <EgToast
          overlay
          visible={showOverlay}
          mode={mode}
          label={label ?? ''}
          dwellDurationMs={EG_TOAST_DEFAULT_DWELL_MS}
          onDwellEnd={handleDwellEnd}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
  },
});