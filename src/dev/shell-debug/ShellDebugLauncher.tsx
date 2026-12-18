import { useCallback, useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ensureShellDebugBootstrap } from '@/dev/shell-debug/shellDebugBootstrap';
import { createShellDebugLauncherDragGesture } from '@/dev/shell-debug/shellDebugLauncherGestures';
import { applyShellDebugMenuTool } from '@/dev/shell-debug/shellDebugMenuActions';
import { SHELL_DEBUG_MENU_SELECTION_ID } from '@/dev/shell-debug/shellDebugMenuConfig';
import { resolveShellDebugMenuItems } from '@/dev/shell-debug/shellDebugMenuModel';
import {
  clampShellDebugLauncherPosition,
  defaultShellDebugLauncherPosition,
  SHELL_DEBUG_LAUNCHER_HIT_PX,
} from '@/dev/shell-debug/shellDebugLauncherMetrics';
import type { ShellDebugMenuToolId } from '@/dev/shell-debug/shellDebugTypes';
import { useShellDebugLauncherPositionStore } from '@/dev/shell-debug/useShellDebugLauncherPositionStore';
import { EgGlassCapsule } from '@/eds/button-glass';
import { EgMenu, shouldUseEgMenuNativeStack } from '@/eds/menu';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPx } from '@/utils/edsTheme';

/**
 * 壳外工具 · 全平台 `EgMenu`（RN = `EgMenuAnchored` 玻璃面板 + 动效）。
 * `GestureDetector` 只包触发器灯泡，勿包 `EgMenu` 整棵（否则 Modal 手势异常）。
 */
export function ShellDebugLauncher() {
  ensureShellDebugBootstrap();
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const { mode, spacing } = useEdsTheme();
  const storedX = useShellDebugLauncherPositionStore((state) => state.x);
  const storedY = useShellDebugLauncherPositionStore((state) => state.y);
  const setStoredPosition = useShellDebugLauncherPositionStore((state) => state.setPosition);
  const nativeMenuHost = shouldUseEgMenuNativeStack();

  const menuItems = useMemo(
    () => resolveShellDebugMenuItems(nativeMenuHost),
    [nativeMenuHost],
  );

  const edgePadding = edsPx(spacing['spacing-4']);
  const hitSize = SHELL_DEBUG_LAUNCHER_HIT_PX;

  const defaultPos = useMemo(
    () =>
      defaultShellDebugLauncherPosition({
        screenWidth,
        screenHeight,
        insetRight: insets.right,
        insetBottom: insets.bottom,
        edgePadding,
        hitSize,
      }),
    [edgePadding, hitSize, insets.bottom, insets.right, screenHeight, screenWidth],
  );

  const offsetX = useSharedValue(storedX ?? defaultPos.x);
  const offsetY = useSharedValue(storedY ?? defaultPos.y);
  const dragOriginX = useSharedValue(0);
  const dragOriginY = useSharedValue(0);
  const minX = useSharedValue(0);
  const maxX = useSharedValue(0);
  const minY = useSharedValue(0);
  const maxY = useSharedValue(0);

  useEffect(() => {
    const clampInput = {
      screenWidth,
      screenHeight,
      insetLeft: insets.left,
      insetTop: insets.top,
      insetRight: insets.right,
      insetBottom: insets.bottom,
      edgePadding,
      hitSize,
    };
    const minXv = insets.left + edgePadding;
    const minYv = insets.top + edgePadding;
    const maxXv = screenWidth - insets.right - edgePadding - hitSize;
    const maxYv = screenHeight - insets.bottom - edgePadding - hitSize;
    minX.value = minXv;
    minY.value = minYv;
    maxX.value = Math.max(minXv, maxXv);
    maxY.value = Math.max(minYv, maxYv);

    const seed = clampShellDebugLauncherPosition({
      ...clampInput,
      x: storedX ?? defaultPos.x,
      y: storedY ?? defaultPos.y,
    });
    offsetX.value = seed.x;
    offsetY.value = seed.y;
  }, [
    defaultPos.x,
    defaultPos.y,
    edgePadding,
    hitSize,
    insets.bottom,
    insets.left,
    insets.right,
    insets.top,
    maxX,
    maxY,
    minX,
    minY,
    offsetX,
    offsetY,
    screenHeight,
    screenWidth,
    storedX,
    storedY,
  ]);

  const persistPosition = useCallback(
    (x: number, y: number) => {
      setStoredPosition(x, y);
    },
    [setStoredPosition],
  );

  const dragGesture = useMemo(
    () =>
      createShellDebugLauncherDragGesture({
        dragOriginX,
        dragOriginY,
        offsetX,
        offsetY,
        minX,
        maxX,
        minY,
        maxY,
        persistPosition,
      }),
    [dragOriginX, dragOriginY, maxX, maxY, minX, minY, offsetX, offsetY, persistPosition],
  );

  const launcherStyle = useAnimatedStyle(() => ({
    position: 'absolute' as const,
    left: offsetX.value,
    top: offsetY.value,
    zIndex: 10_000,
    elevation: 10_000,
  }));

  const onSelect = useCallback((id: string) => {
    const tool = id as ShellDebugMenuToolId;
    requestAnimationFrame(() => applyShellDebugMenuTool(tool));
  }, []);

  const menuTrigger = useCallback(
    (ctx: { open: () => void; disabled: boolean }) => {
      const openMenu = () => {
        if (!ctx.disabled) {
          ctx.open();
        }
      };

      return (
        <GestureDetector gesture={dragGesture}>
          <Animated.View collapsable={false} style={styles.triggerDragHost}>
            <EgGlassCapsule
              kind="icon"
              iconCount={1}
              icon="eds-bulb-fill"
              size="md"
              mode={mode}
              disabled={ctx.disabled}
              onPress={nativeMenuHost ? undefined : openMenu}
              testID="shell-debug-menu-trigger"
              accessibilityLabel="Shell debug tools"
            />
          </Animated.View>
        </GestureDetector>
      );
    },
    [dragGesture, mode, nativeMenuHost],
  );

  return (
    <Animated.View style={[styles.launcherHost, launcherStyle]} collapsable={false}>
      <EgMenu
        testID="shell-debug-menu"
        accessibilityLabel="Shell debug tools"
        mode={mode}
        size="md"
        items={menuItems}
        selectedId={SHELL_DEBUG_MENU_SELECTION_ID}
        defaultSelectedId={SHELL_DEBUG_MENU_SELECTION_ID}
        placement="top"
        align="end"
        onSelect={onSelect}
        trigger={menuTrigger}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  launcherHost: {
    alignSelf: 'flex-start',
    overflow: 'visible',
  },
  triggerDragHost: {
    alignSelf: 'flex-start',
  },
});