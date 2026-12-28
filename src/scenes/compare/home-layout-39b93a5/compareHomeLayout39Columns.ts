import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

import { isTabBarPersistentWindow } from '@/hooks/useTabBarPersistent';

/** 冻结 @ 39b93a5 · 手机竖屏 · 主页快捷入口行基准列数。 */
const COLUMNS_PORTRAIT = 4;
/** 冻结 @ 39b93a5 · 折叠屏主页快捷入口每行（7 入口 + More 同一行）。 */
const COLUMNS_FOLDABLE = 8;

function compareHomeLayout39ColumnsPerRow(width: number, height: number): number {
  return isTabBarPersistentWindow(width, height) ? COLUMNS_FOLDABLE : COLUMNS_PORTRAIT;
}

/** 冻结 @ 39b93a5 · 仅 {@link CompareHomeLayout39Scene}。 */
export function useCompareHomeLayout39QuickEntryColumnsPerRow(): number {
  const { width, height } = useWindowDimensions();
  return useMemo(() => compareHomeLayout39ColumnsPerRow(width, height), [width, height]);
}