import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import type { ViewStyle } from 'react-native';

import { isTabBarPersistentWindow } from '@/hooks/useTabBarPersistent';

/** 手机竖屏 · 主页快捷入口行 / 服务 Sheet 宫格基准列数。 */
export const QUICK_ENTRY_COLUMNS_PORTRAIT = 4;
/** 折叠屏 · **主页**快捷入口每行（7 入口 + More 同一行）。 */
export const HOME_QUICK_ENTRY_COLUMNS_FOLDABLE = 8;
/** 折叠屏 · Services Sheet / 编辑置顶格每行 5 等分。 */
export const QUICK_ENTRY_GRID_COLUMNS_FOLDABLE = 5;

export function homeQuickEntryColumnsPerRow(width: number, height: number): number {
  return isTabBarPersistentWindow(width, height)
    ? HOME_QUICK_ENTRY_COLUMNS_FOLDABLE
    : QUICK_ENTRY_COLUMNS_PORTRAIT;
}

export function quickEntryGridColumnsPerRow(width: number, height: number): number {
  return isTabBarPersistentWindow(width, height)
    ? QUICK_ENTRY_GRID_COLUMNS_FOLDABLE
    : QUICK_ENTRY_COLUMNS_PORTRAIT;
}

/** @deprecated 命名保留 — 等同 {@link quickEntryGridColumnsPerRow}（Sheet / 编辑格，非主页行）。 */
export function quickEntryColumnsPerRow(width: number, height: number): number {
  return quickEntryGridColumnsPerRow(width, height);
}

export function useHomeQuickEntryColumnsPerRow(): number {
  const { width, height } = useWindowDimensions();
  return useMemo(() => homeQuickEntryColumnsPerRow(width, height), [width, height]);
}

export function useQuickEntryColumnsPerRow(): number {
  const { width, height } = useWindowDimensions();
  return useMemo(() => quickEntryGridColumnsPerRow(width, height), [width, height]);
}

/**
 * 主页快捷入口行：第一行始终铺满（右侧贴边）；从第二行起末行不满则左起顺排；仅 1 项时靠右。
 */
export function homeQuickEntryRowLayoutStyle(
  rowIndex: number,
  rowLength: number,
  perRow: number,
  gapPx: number,
): ViewStyle {
  if (rowIndex === 0 && rowLength > 1) {
    return { justifyContent: 'space-between' };
  }
  if (rowLength === perRow) {
    return { justifyContent: 'space-between' };
  }
  if (rowLength <= 1) {
    return { justifyContent: 'flex-end' };
  }
  return { justifyContent: 'flex-start', gap: gapPx };
}