import type { ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * 对齐 DS `EgPage`：单页滚动区左右收进安全区，不贯穿侧边控制区（折叠屏横向系统 Tab 侧栏 · 刘海 / 摄像头）；
 * 页底色由外层铺满。`EgSplitPage` 栏内由壳层让位，传 `inSplitPane` 跳过。
 */
export function useEdsPageSideInsets(inSplitPane = false): ViewStyle | null {
  const { left, right } = useSafeAreaInsets();
  if (inSplitPane || (left === 0 && right === 0)) return null;
  return { marginLeft: left, marginRight: right };
}
