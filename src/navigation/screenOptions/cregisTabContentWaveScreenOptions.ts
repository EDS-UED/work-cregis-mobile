import type { StackNavigationOptions } from '@react-navigation/stack';

import { EG_PAGE_CONTENT_WAVE_OPTION } from '@/eds/page-content-reveal';

/** Tab 根屏 · `egContentWave` 标记；正文波浪由 `TabContentWaveScope` 挂 Provider（与 DS 4874518 一致）。 */
export const cregisTabContentWaveScreenOptions = {
  [EG_PAGE_CONTENT_WAVE_OPTION]: true,
} as StackNavigationOptions;