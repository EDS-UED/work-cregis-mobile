import { useWindowDimensions } from 'react-native';

/** 与 eds-mobile `sideToolbar.ts` 同源 — 同步 dist 后可改 shim。 */
export const EG_EXPANDED_MIN_WIDTH = 840;

export function isEgSideToolbarWindow(width: number, height: number): boolean {
  return width > height && width >= EG_EXPANDED_MIN_WIDTH;
}

/** 横向 Expanded — 系统 Tab 竖排侧边；顶栏 icon 应移入工具栏（见 `HomeSideToolbar`）。 */
export function useEgSideToolbarWindow(): boolean {
  const { width, height } = useWindowDimensions();
  return isEgSideToolbarWindow(width, height);
}