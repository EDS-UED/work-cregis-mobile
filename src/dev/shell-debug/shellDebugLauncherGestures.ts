import { Gesture } from 'react-native-gesture-handler';
import { runOnJS, type SharedValue } from 'react-native-reanimated';

/** 超过此位移即进入 drag，短于则留给点击开菜单。 */
export const SHELL_DEBUG_LAUNCHER_DRAG_MIN_DISTANCE_PX = 8;

export const SHELL_DEBUG_LAUNCHER_LONG_PRESS_MS = 280;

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
 * 拖动：按下不松手移动（Pan）或长按后移动（Long Press + Pan）均可。
 * 轻点抬起仍由触发器处理菜单。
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

  const longPress = Gesture.LongPress()
    .minDuration(SHELL_DEBUG_LAUNCHER_LONG_PRESS_MS)
    .onStart(armDragOrigin);

  const pan = Gesture.Pan()
    .minDistance(SHELL_DEBUG_LAUNCHER_DRAG_MIN_DISTANCE_PX)
    .onStart(armDragOrigin)
    .onUpdate((event) => {
      applyDrag(event.translationX, event.translationY);
    })
    .onEnd(() => {
      runOnJS(persistPosition)(offsetX.value, offsetY.value);
    });

  return Gesture.Simultaneous(longPress, pan);
}