import {
  presetBar,
  presetBodyLargeHeavy,
  presetBodyLargeStrong,
  presetBodyMediumHeavy,
  presetBodyMediumStrong,
  presetBodySmallHeavy,
  presetBodySmallStrong,
  presetDisplay,
  presetFootnoteStrong,
  presetHeadline,
  presetHero,
  presetTitle,
} from '@eds/internal/dist/components/shared/typographyStyles.js';
import { getThemeColors } from '@/eds/theme';
import mobileTheme from '@/eds/tokens';
import type { Theme } from '@react-navigation/native';
import { Platform, type ColorValue, type TextStyle } from 'react-native';

import {
  applyCregisBrandColors,
  CREGIS_BRAND_COLOR,
  CREGIS_BRAND_DISPLAY_P3,
} from '@/utils/cregisBrandColors';

export { CREGIS_BRAND_COLOR, CREGIS_BRAND_DISPLAY_P3, applyCregisBrandColors };

type ThemeColors = ReturnType<typeof getThemeColors>;
type Typography = typeof mobileTheme.typography.base;
type FontWeightKey = 'weight-regular' | 'weight-medium' | 'weight-semibold' | 'weight-bold';

/** EDS motion/base.json opacity tokens. */
export const EDS_MOTION_OPACITY = {
  hidden: 0,
  dim: 0.4,
  subtle: 0.7,
  visible: 1,
} as const;

/** EDS spacing / typography 数值 → px（来自 @eds-evergreen/mobile）。 */
export function edsPx(value: string | number) {
  return typeof value === 'number' ? value : Number.parseFloat(value);
}

/** 业务 Scene 默认水平内容边距 — `spacing-5`（20px · `var(--spacing-5)`）。 */
export const EDS_SCENE_CONTENT_INSET = 'spacing-5' as const;

/** 导航底到首屏内容 — `spacing-4`（16px · `var(--spacing-4)`）。全站默认。 */
export const EDS_NAV_CONTENT_GAP = 'spacing-4' as const;

export function edsSceneContentInset(spacing: typeof mobileTheme.spacing) {
  return edsPx(spacing[EDS_SCENE_CONTENT_INSET]);
}

export function edsNavContentGap(spacing: typeof mobileTheme.spacing) {
  return edsPx(spacing[EDS_NAV_CONTENT_GAP]);
}

/** `EgNavBar` 水平 padding — `spacing-4`（16），与 `EG_NAV_BAR_PADDING_HORIZONTAL` 一致。 */
export const EDS_NAV_BAR_HORIZONTAL_INSET = 'spacing-4' as const;

export function edsNavBarHorizontalInset(spacing: typeof mobileTheme.spacing) {
  return edsPx(spacing[EDS_NAV_BAR_HORIZONTAL_INSET]);
}

export function getCregisThemeColors(mode: 'light' | 'dark'): ThemeColors {
  return applyCregisBrandColors(getThemeColors(mode));
}

/** 页面背景 — 与 CSS `var(--box-page)` 同源 token `box-page`。 */
export const EDS_PAGE_BACKGROUND = 'box-page' as const;
/** 卡片分组页背景 — `var(--box-page-card)`。 */
export const EDS_PAGE_CARD_BACKGROUND = 'box-page-card' as const;

export function edsPageBackground(colors: ThemeColors) {
  return String(colors[EDS_PAGE_BACKGROUND]);
}

export function edsPageCardBackground(colors: ThemeColors) {
  return String(colors[EDS_PAGE_CARD_BACKGROUND]);
}

export function edsFontWeight(typography: Typography, weight: FontWeightKey) {
  return String(typography[weight]) as '400' | '500' | '600' | '700';
}

/** RN  bundled 字重 — 每档独立 `EDSText-*` face（与 eds-mobile `edsFontStyle` 一致）。 */
export function edsNativeFontFamily(typography: Typography, weight: FontWeightKey) {
  const numeric = edsFontWeight(typography, weight);
  const face =
    mobileTheme.fonts.sans.weights[numeric] ?? mobileTheme.fonts.sans.weights['400'];
  return String(face);
}

function edsTextStyle(
  typography: Typography,
  colors: ThemeColors,
  size: keyof Typography,
  lineHeight: keyof Typography,
  weight: FontWeightKey,
  color: keyof ThemeColors,
) {
  return {
    fontFamily: edsNativeFontFamily(typography, weight),
    fontSize: edsPx(typography[size]),
    lineHeight: edsPx(typography[lineHeight]),
    color: String(colors[color]),
  };
}

/** DS `typographyStyles` preset + 语义色（与 `.typography-*` / `preset*` 同源）。 */
function edsTypographyClassPreset(
  colors: ThemeColors,
  preset: () => Pick<TextStyle, 'fontSize' | 'lineHeight' | 'fontWeight' | 'fontFamily'>,
  color: keyof ThemeColors = 'text-base-primary',
) {
  return {
    ...preset(),
    color: String(colors[color]),
  };
}

export function createEdsTypographyStyles(
  colors: ThemeColors,
  typography: Typography = mobileTheme.typography.base,
) {
  return {
    /** `.typography-hero` · 40/52 · weight-semibold */
    hero: edsTypographyClassPreset(colors, presetHero),
    /** `.typography-display` · 34/44 · weight-semibold */
    display: edsTypographyClassPreset(colors, presetDisplay),
    /** `.typography-headline` · 26/32 · weight-semibold */
    headline: edsTypographyClassPreset(colors, presetHeadline),
    /** `.typography-title` · 21/28 · weight-semibold（`eds-title-weight`） */
    title: edsTypographyClassPreset(colors, presetTitle),
    body: edsTextStyle(
      typography,
      colors,
      'size-body-medium',
      'line-height-body-medium',
      'weight-regular',
      'text-base-primary',
    ),
    /** `.typography-body-large` */
    bodyLarge: edsTextStyle(
      typography,
      colors,
      'size-body-large',
      'line-height-body-large',
      'weight-regular',
      'text-base-primary',
    ),
    /** `.typography-body-large-heavy` */
    bodyLargeSemibold: edsTypographyClassPreset(colors, presetBodyLargeHeavy),
    /** `.typography-body-large-strong` */
    bodyLargeStrong: edsTypographyClassPreset(colors, presetBodyLargeStrong),
    /** `typography-body-medium` · weight-regular (400) */
    bodyMedium: edsTextStyle(
      typography,
      colors,
      'size-body-medium',
      'line-height-body-medium',
      'weight-regular',
      'text-base-primary',
    ),
    /** `.typography-body-medium-strong` */
    bodyMediumStrong: edsTypographyClassPreset(colors, presetBodyMediumStrong),
    /** `.typography-body-medium-heavy` */
    bodySemibold: edsTypographyClassPreset(colors, presetBodyMediumHeavy),
    detail: edsTextStyle(
      typography,
      colors,
      'size-detail',
      'line-height-detail',
      'weight-regular',
      'text-base-primary',
    ),
    /** `.typography-detail-strong`（与 `typographyStyles` · `DETAIL_STRONG` 同源） */
    detailStrong: edsTextStyle(
      typography,
      colors,
      'size-detail',
      'line-height-detail',
      'weight-semibold',
      'text-base-primary',
    ),
    footnote: edsTextStyle(
      typography,
      colors,
      'size-footnote',
      'line-height-footnote',
      'weight-regular',
      'text-base-secondary',
    ),
    /** 13 — `size-footnote` + primary（如快捷入口标签）。 */
    footnotePrimary: edsTextStyle(
      typography,
      colors,
      'size-footnote',
      'line-height-footnote',
      'weight-regular',
      'text-base-primary',
    ),
    /** `.typography-footnote-strong` · secondary */
    footnoteStrong: edsTypographyClassPreset(
      colors,
      presetFootnoteStrong,
      'text-base-secondary',
    ),
    bodySmall: edsTextStyle(
      typography,
      colors,
      'size-body-small',
      'line-height-body-small',
      'weight-regular',
      'text-base-primary',
    ),
    bodySmallTertiary: edsTextStyle(
      typography,
      colors,
      'size-body-small',
      'line-height-body-small',
      'weight-regular',
      'text-base-tertiary',
    ),
    bodySmallSecondary: edsTextStyle(
      typography,
      colors,
      'size-body-small',
      'line-height-body-small',
      'weight-regular',
      'text-base-secondary',
    ),
    /** `.typography-body-small-strong` · primary */
    bodySmallMedium: edsTypographyClassPreset(colors, presetBodySmallStrong),
    /** `.typography-body-small-strong` · secondary */
    bodySmallStrong: edsTypographyClassPreset(
      colors,
      presetBodySmallStrong,
      'text-base-secondary',
    ),
    /** `.typography-body-small-heavy` */
    bodySmallSemibold: edsTypographyClassPreset(colors, presetBodySmallHeavy),
    /** `.typography-body-small-heavy` · tertiary（分组标题等） */
    bodySmallHeavy: edsTypographyClassPreset(
      colors,
      presetBodySmallHeavy,
      'text-base-tertiary',
    ),
    /** `.typography-bar` · RN 直出字号（无 Web 2× scale） */
    bar: edsTypographyClassPreset(colors, presetBar, 'text-base-secondary'),
    brand: {
      ...edsTextStyle(
        typography,
        colors,
        'size-body-medium',
        'line-height-body-medium',
        'weight-medium',
        'text-base-primary',
      ),
      color: String(colors.brand),
    },
    /** body-medium · regular · `text-base-secondary`（α 60%） */
    secondary: {
      ...edsTextStyle(
        typography,
        colors,
        'size-body-medium',
        'line-height-body-medium',
        'weight-regular',
        'text-base-primary',
      ),
      color: String(colors['text-base-secondary']),
    },
    tertiary: {
      ...edsTextStyle(
        typography,
        colors,
        'size-body-medium',
        'line-height-body-medium',
        'weight-regular',
        'text-base-primary',
      ),
      color: String(colors['text-base-tertiary']),
    },
  } as const;
}

export type EdsTypographyStyles = ReturnType<typeof createEdsTypographyStyles>;
export type EdsTextVariant = keyof EdsTypographyStyles;

export function createEdsNavigationTheme(mode: 'light' | 'dark'): Theme {
  const colors = getCregisThemeColors(mode);
  const typography = mobileTheme.typography.base;

  return {
    dark: mode === 'dark',
    colors: {
      primary: String(colors.brand),
      background: edsPageBackground(colors),
      card: edsPageBackground(colors),
      text: String(colors['text-base-primary']),
      border: String(colors['stroke-divider']),
      notification: String(colors.danger),
    },
    fonts:
      Platform.OS === 'android'
        ? {
            regular: { fontFamily: edsNativeFontFamily(typography, 'weight-regular'), fontWeight: '400' },
            medium: { fontFamily: edsNativeFontFamily(typography, 'weight-medium'), fontWeight: '500' },
            bold: { fontFamily: edsNativeFontFamily(typography, 'weight-semibold'), fontWeight: '600' },
            heavy: { fontFamily: edsNativeFontFamily(typography, 'weight-bold'), fontWeight: '700' },
          }
        : {
            regular: {
              fontFamily: edsNativeFontFamily(typography, 'weight-regular'),
              fontWeight: edsFontWeight(typography, 'weight-regular'),
            },
            medium: {
              fontFamily: edsNativeFontFamily(typography, 'weight-medium'),
              fontWeight: edsFontWeight(typography, 'weight-medium'),
            },
            bold: {
              fontFamily: edsNativeFontFamily(typography, 'weight-semibold'),
              fontWeight: edsFontWeight(typography, 'weight-semibold'),
            },
            heavy: {
              fontFamily: edsNativeFontFamily(typography, 'weight-bold'),
              fontWeight: edsFontWeight(typography, 'weight-bold'),
            },
          },
  };
}
