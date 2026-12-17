/** 与 `EgGlassCapsule` `size="md"` icon 触控区一致（测量近似）。 */
export const SHELL_DEBUG_LAUNCHER_HIT_PX = 44;
/** 默认锚点相对右下角安全区内边再抬高（60px）。 */
export const SHELL_DEBUG_LAUNCHER_DEFAULT_LIFT_PX = 60;

export function clampShellDebugLauncherPosition(input: {
  x: number;
  y: number;
  screenWidth: number;
  screenHeight: number;
  insetLeft: number;
  insetTop: number;
  insetRight: number;
  insetBottom: number;
  edgePadding: number;
  hitSize: number;
}) {
  const {
    x,
    y,
    screenWidth,
    screenHeight,
    insetLeft,
    insetTop,
    insetRight,
    insetBottom,
    edgePadding,
    hitSize,
  } = input;
  const minX = insetLeft + edgePadding;
  const minY = insetTop + edgePadding;
  const maxX = screenWidth - insetRight - edgePadding - hitSize;
  const maxY = screenHeight - insetBottom - edgePadding - hitSize;
  return {
    x: Math.min(Math.max(x, minX), Math.max(minX, maxX)),
    y: Math.min(Math.max(y, minY), Math.max(minY, maxY)),
  };
}

export function defaultShellDebugLauncherPosition(input: {
  screenWidth: number;
  screenHeight: number;
  insetRight: number;
  insetBottom: number;
  edgePadding: number;
  hitSize: number;
}) {
  const { screenWidth, screenHeight, insetRight, insetBottom, edgePadding, hitSize } = input;
  return {
    x: screenWidth - insetRight - edgePadding - hitSize,
    y:
      screenHeight -
      insetBottom -
      edgePadding -
      hitSize -
      SHELL_DEBUG_LAUNCHER_DEFAULT_LIFT_PX,
  };
}