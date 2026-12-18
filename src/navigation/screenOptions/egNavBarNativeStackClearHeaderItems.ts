import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';

import { shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';

type EgNavBarNativeStackClearHeaderItemsOptions = {
  /** 离焦首页等 — 一并卸掉左栏玻璃钮，避免推入转场中仍命中公司/扫码区。 */
  clearLeft?: boolean;
};

/** iOS 26+ 子页须显式清空右栏，避免首页 `unstable_headerRightItems` 残留（热更新后误触扫一扫等）。 */
export function egNavBarNativeStackClearHeaderItems(
  options: EgNavBarNativeStackClearHeaderItemsOptions = {},
): Pick<
  NativeStackNavigationOptions,
  'unstable_headerLeftItems' | 'unstable_headerRightItems'
> {
  if (!shouldUseEgNavBarNativeStack()) {
    return {};
  }

  return {
    unstable_headerRightItems: () => [],
    ...(options.clearLeft ? { unstable_headerLeftItems: () => [] } : null),
  };
}