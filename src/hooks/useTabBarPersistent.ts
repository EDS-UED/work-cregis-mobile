import { useWindowDimensions } from 'react-native';

/** 窗口短边 ≥ 600（Material Medium）— 折叠屏内屏 / 平板。 */
const TAB_BAR_PERSISTENT_MIN_SHORT_SIDE = 600;

export function isTabBarPersistentWindow(width: number, height: number): boolean {
  return Math.min(width, height) >= TAB_BAR_PERSISTENT_MIN_SHORT_SIDE;
}

/** 折叠屏 / 平板：Tab 全页常驻；手机：仅 Tab 根页显示，内页隐藏。 */
export function useTabBarPersistent(): boolean {
  const { width, height } = useWindowDimensions();
  return isTabBarPersistentWindow(width, height);
}
