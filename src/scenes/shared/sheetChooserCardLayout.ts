import type { EgSheetsActionsBlankCompensation } from '@/eds/sheets';
import type mobileTheme from '@/eds/tokens';
import type { useThemeColors } from '@/hooks/useEffectiveTheme';
import { edsPx } from '@/utils/edsTheme';

/** Sheet 底栏 action · adaptive 高度留白 · 与钱包切换 / 矿工费支付等卡列表一致。 */
export const SHEET_CHOOSER_ACTIONS_BLANK_COMPENSATION =
  'spacing-14' as const satisfies EgSheetsActionsBlankCompensation;

/** 选择卡 ↔ 选择卡 · `spacing-4`（16px）。 */
export function sheetChooserCardGap(spacing: typeof mobileTheme.spacing): number {
  return edsPx(spacing['spacing-4']);
}

/** 选择卡 · 水平内边距 · `spacing-5`（20px）。 */
export function sheetChooserCardPaddingHorizontal(
  spacing: typeof mobileTheme.spacing,
): number {
  return edsPx(spacing['spacing-5']);
}

/** 选择卡 · 垂直内边距 · `spacing-4`（16px）。 */
export function sheetChooserCardPaddingVertical(
  spacing: typeof mobileTheme.spacing,
): number {
  return edsPx(spacing['spacing-4']);
}

/** 选择卡 · 正文 ↔ 右侧勾选 · `spacing-3`（12px）。 */
export function sheetChooserCardCheckLeadingGap(
  spacing: typeof mobileTheme.spacing,
): number {
  return edsPx(spacing['spacing-3']);
}

/** 选择卡 · 说明副文本 ↔ 尾行（如预计费用）· `spacing-2`（8px）。 */
export function sheetChooserCardFooterTopGap(
  spacing: typeof mobileTheme.spacing,
): number {
  return edsPx(spacing['spacing-2']);
}

/** 选择卡 · 标题行 ↔ 说明 · 默认 `spacing-05`（2px）。 */
export function sheetChooserCardTitleDescriptionGap(
  spacing: typeof mobileTheme.spacing,
): number {
  return edsPx(spacing['spacing-05']);
}

/** 选择卡 · 标题行 ↔ 说明（代付等带预计尾行）· `spacing-1`（4px）。 */
export function sheetChooserCardTitleDescriptionGapLoose(
  spacing: typeof mobileTheme.spacing,
): number {
  return edsPx(spacing['spacing-1']);
}

export function sheetChooserCardBorderRadius(spacing: typeof mobileTheme.spacing): number {
  return edsPx(spacing['radius-sm']);
}

type ThemeColors = ReturnType<typeof useThemeColors>;

/** 选择卡背景 · 默认 `material-card-shallow` · 按压 `event-tap`。 */
export function sheetChooserCardBackgroundColor(
  colors: ThemeColors,
  pressed: boolean,
): string {
  return String(pressed ? colors['event-tap'] : colors['material-card-shallow']);
}