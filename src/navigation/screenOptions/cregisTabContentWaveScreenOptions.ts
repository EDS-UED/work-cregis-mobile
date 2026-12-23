import type { StackNavigationOptions } from '@react-navigation/stack';

import { EG_PAGE_CONTENT_WAVE_OPTION } from '@/eds/page-content-reveal';

import { edsPageRootScreenOptions } from '@/navigation/screenOptions/edsPageStackNavigatorConfig';

/** Tab 根屏 · `egContentWave`（与 `egPageScreenOptions({ contentWave })` / `EgPage` `contentWave` 同语义）。 */
export const cregisTabContentWaveScreenOptions = {
  [EG_PAGE_CONTENT_WAVE_OPTION]: true,
} as StackNavigationOptions;

/** 各 Tab Stack 根路由默认项：根卡样式 + 内容波浪标记。 */
export const cregisTabRootScreenOptions: StackNavigationOptions = {
  ...edsPageRootScreenOptions,
  ...cregisTabContentWaveScreenOptions,
};