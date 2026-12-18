import { Gesture } from 'react-native-gesture-handler';
import { runOnJS, type SharedValue } from 'react-native-reanimated';

/** 超过此位移才激活拖动，短按留给 `EgGlassCapsule` / `EgMenu`。 */
export const SHELL_DEBUG_LAUNCHER_DRAG_ACTIVE_OFFSET_PX = 14;

export const SHELL_DEBUG_LAUNCHER_LONG_PRESS_MS = 320;

type CreateShellDebugLauncherDragGestureInput = {
  dragOriginX: SharedValue<number>;
  dragOriginY: SharedValue<number>;
  offsetX: SharedValue<number>;
  offsetY: SharedValue<number>;
  minX: SharedValue<number>;
  maxX: SharedValue<number>;
  minY: SharedValue<number>;
  maxY: SharedValue<number>;
  persistPosition: (x: number, y: number) => void;
};

/**
 * 拖动：位移超过 `activeOffset` 或长按后滑动；轻点不抢 `EgMenu` / 玻璃钮。
 */
export function createShellDebugLauncherDragGesture({
  dragOriginX,
  dragOriginY,
  offsetX,
  offsetY,
  minX,
  maxX,
  minY,
  maxY,
  persistPosition,
}: CreateShellDebugLauncherDragGestureInput) {
  const armDragOrigin = () => {
    'worklet';
    dragOriginX.value = offsetX.value;
    dragOriginY.value = offsetY.value;
  };

  const applyDrag = (translationX: number, translationY: number) => {
    'worklet';
    offsetX.value = Math.min(
      Math.max(dragOriginX.value + translationX, minX.value),
      maxX.value,
    );
    offsetY.value = Math.min(
      Math.max(dragOriginY.value + translationY, minY.value),
      maxY.value,
    );
  };

  const offset = SHELL_DEBUG_LAUNCHER_DRAG_ACTIVE_OFFSET_PX;

  const longPressArm = Gesture.LongPress()
    .minDuration(SHELL_DEBUG_LAUNCHER_LONG_PRESS_MS)
    .onStart(armDragOrigin);

  const pan = Gesture.Pan()
    .activeOffsetX([-offset, offset])
    .activeOffsetY([-offset, offset])
    .onStart(armDragOrigin)
    .onUpdate((event) => {
      applyDrag(event.translationX, event.translationY);
    })
    .onEnd(() => {
      runOnJS(persistPosition)(offsetX.value, offsetY.value);
    });

  return Gesture.Simultaneous(longPressArm, pan);
}