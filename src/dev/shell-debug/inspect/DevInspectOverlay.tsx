import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { measureViewInWindow } from '@/dev/shell-debug/inspect/measureInspectFiber';
import { useShellDebugDevInspectStore } from '@/dev/shell-debug/useShellDebugDevInspectStore';
import { useShellDebugToolStore } from '@/dev/shell-debug/useShellDebugToolStore';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

/** Dev 点选层：拦截业务点击，高亮当前 RN 节点。 */
export function DevInspectOverlay() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { spacing, colors } = useEdsTheme();
  const overlayRef = useRef<ComponentRef<typeof View>>(null);
  const [overlayOrigin, setOverlayOrigin] = useState({ left: 0, top: 0 });
  const inspectArmed = useShellDebugDevInspectStore((state) => state.inspectArmed);
  const previewFrame = useShellDebugDevInspectStore((state) => state.previewFrame);
  const pinnedInfo = useShellDebugDevInspectStore((state) => state.pinnedInfo);
  const previewAtPoint = useShellDebugDevInspectStore((state) => state.previewAtPoint);
  const pinAtPoint = useShellDebugDevInspectStore((state) => state.pinAtPoint);
  const panelOpen = useShellDebugToolStore((state) => state.activePanel === 'dev');

  const pickFromEvent = useCallback(
    async (event: GestureResponderEvent, mode: 'preview' | 'pin') => {
      const overlayFrame = await measureViewInWindow(overlayRef.current);
      const pageX = event.nativeEvent.pageX;
      const pageY = event.nativeEvent.pageY;
      if (!overlayFrame) {
        if (mode === 'pin') {
          await pinAtPoint(pageX, pageY);
        } else {
          await previewAtPoint(pageX, pageY);
        }
        return;
      }
      if (mode === 'pin') {
        await pinAtPoint(pageX, pageY);
        return;
      }
      await previewAtPoint(pageX, pageY);
    },
    [pinAtPoint, previewAtPoint],
  );

  if (!inspectArmed) {
    return null;
  }

  const highlight = pinnedInfo?.frame ?? previewFrame;
  const highlightLeft = (highlight?.left ?? 0) - overlayOrigin.left;
  const highlightTop = (highlight?.top ?? 0) - overlayOrigin.top;

  return (
    <View
      ref={overlayRef}
      collapsable={false}
      pointerEvents={panelOpen ? 'none' : 'auto'}
      onStartShouldSetResponder={() => !panelOpen}
      onResponderGrant={(event) => {
        void pickFromEvent(event, 'preview');
      }}
      onResponderMove={(event) => {
        void pickFromEvent(event, 'preview');
      }}
      onResponderRelease={(event) => {
        void pickFromEvent(event, 'pin');
      }}
      onLayout={() => {
        void measureViewInWindow(overlayRef.current).then((frame) => {
          if (frame) {
            setOverlayOrigin({ left: frame.left, top: frame.top });
          }
        });
      }}
      style={styles.overlay}
      testID="shell-debug-dev-overlay"
      accessibilityLabel={t('shellDebug.hintPick')}
    >
      {highlight ? (
        <View
          pointerEvents="none"
          style={[
            styles.highlight,
            {
              left: highlightLeft,
              top: highlightTop,
              width: highlight.width,
              height: highlight.height,
              borderWidth: edsPx(spacing['stroke-xl']),
              borderColor: String(colors['material-brand']),
              backgroundColor: String(colors['material-brand-weaken']),
            },
          ]}
        />
      ) : null}

      {!pinnedInfo ? (
        <View
          pointerEvents="none"
          style={[
            styles.hint,
            {
              top: insets.top + edsPx(spacing['spacing-4']),
              marginHorizontal: edsPx(spacing['spacing-5']),
              paddingHorizontal: edsPx(spacing['spacing-5']),
              paddingVertical: edsPx(spacing['spacing-3']),
              borderRadius: edsPx(spacing['radius-md']),
              backgroundColor: String(colors['box-page-card']),
              gap: edsPx(spacing['spacing-1']),
            },
          ]}
          testID="shell-debug-dev-hint"
        >
          <SceneText variant="bodyMedium">{t('shellDebug.hintPick')}</SceneText>
          <SceneText variant="footnote" style={{ color: String(colors['text-base-tertiary']) }}>
            {t('shellDebug.hintExit')}
          </SceneText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 9_990,
    elevation: 9_990,
  },
  highlight: {
    position: 'absolute',
  },
  hint: {
    position: 'absolute',
    alignSelf: 'center',
    left: 0,
    right: 0,
  },
});
