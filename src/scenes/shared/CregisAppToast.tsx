import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { EgToast, EG_TOAST_DEFAULT_DWELL_MS, resolveFloatMotionTokens } from '@/eds/feedback';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { useCregisToastStore } from '@/store/useCregisToastStore';

/** 与 `EgToast` 内 opacity timing 一致，略加余量给 spring 收尾。 */
const toastExitMs = resolveFloatMotionTokens().opacityDurationMs + 120;

/**
 * App 根吐司 — Showcase `toast-demo`：
 * 保持挂载 · `visible` false→true 触发 float 入场 · 停留结束先出场再清 store。
 */
export function CregisAppToast() {
  const { mode } = useEdsTheme();
  const message = useCregisToastStore((state) => state.message);
  const hide = useCregisToastStore((state) => state.hide);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const enterFrame = useRef<number | null>(null);

  useEffect(() => {
    if (message == null) {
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
    setVisible(false);
    enterFrame.current = requestAnimationFrame(() => {
      enterFrame.current = null;
      setVisible(true);
    });
  }, [message]);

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
      hide();
    }, toastExitMs);
  }, [hide]);

  const handleDwellEnd = useCallback(() => {
    setVisible(false);
    clearAfterExit();
  }, [clearAfterExit]);

  if (label == null) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={styles.host}>
      <EgToast
        overlay
        visible={visible}
        mode={mode}
        label={label}
        dwellDurationMs={EG_TOAST_DEFAULT_DWELL_MS}
        onDwellEnd={handleDwellEnd}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
  },
});