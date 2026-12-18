import type { ViewStyle } from 'react-native';

import { egDataListRowGap } from '@/eds/data-list';
import {
  dataListRowGap,
  getDataListRowLayout,
  type DataListRowLayout,
} from '@/scenes/shared/dataListLayout';
import { edsPx } from '@/utils/edsTheme';
import type mobileTheme from '@/eds/tokens';

/** 通知 DL · 行布局 · 与全站 `getDataListRowLayout` / Showcase 一致。 */
export function messagesDataListRowLayout(
  spacing: typeof mobileTheme.spacing,
): DataListRowLayout {
  return getDataListRowLayout(spacing);
}

/** 行首图形 ↔ 文案 · `spacing-3`（12px）· {@link EG_DATA_LIST_GRAPHIC_TEXT_GAP}。 */
export function messagesDataListMediaGap(spacing: typeof mobileTheme.spacing): number {
  return edsPx(spacing['spacing-3']);
}

/** 行间 · `spacing-1`（4px）· DS `EgDataList` 默认 `rowGap`。 */
export function messagesDataListRowGap(spacing: typeof mobileTheme.spacing): number {
  void spacing;
  return dataListRowGap(spacing);
}

/** 日历分组标题 ↔ 本组行 · `spacing-1-5`（6px）。 */
export function messagesDataListSectionShellStyle(
  spacing: typeof mobileTheme.spacing,
): ViewStyle {
  return { gap: edsPx(spacing['spacing-1-5']) };
}

/** 日期分组与分组之间 · `spacing-7`（28px）。 */
export function messagesDataListSectionGroupGap(
  spacing: typeof mobileTheme.spacing,
): number {
  return edsPx(spacing['spacing-7']);
}

export { egDataListRowGap };