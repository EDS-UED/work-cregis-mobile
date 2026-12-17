import { useMemo } from 'react';
import type { StackNavigationOptions } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';

import { egNavBarNativeStackOptions } from '@/eds/nav-bar';
import { shouldUseEgEdsAnimaNativePage } from '@/eds/page-motion';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPageRootScreenOptions } from '@/navigation/screenOptions/edsPageStackNavigatorConfig';
import { cregisTabContentWaveScreenOptions } from '@/navigation/screenOptions/cregisTabContentWaveScreenOptions';
import { edsPageBackground } from '@/utils/edsTheme';

import { useHomeIosNativeHeaderItems } from '@/scenes/home/useHomeIosNativeHeaderItems';

/**
 * HomeMain — iOS 26+ 系统 Nav + scroll edge；其余 `headerShown: false` + `HomeTopBar` overlay。
 * 首页 Tab 根：`background: 'visible'` → 顶栏材质常显 `soft`（滚动时常驻，勿 hidden↔soft 闪动）。
 */
export function useHomeMainScreenOptions(): StackNavigationOptions {
  const { colors, mode } = useEdsTheme();
  const { t } = useTranslation();
  const pageBackground = edsPageBackground(colors);
  const iosItems = useHomeIosNativeHeaderItems();

  return useMemo(() => {
    if (shouldUseEgEdsAnimaNativePage()) {
      return {
        ...cregisTabContentWaveScreenOptions,
        ...egNavBarNativeStackOptions({
          title: t('tabs.home'),
          showTitle: false,
          showLeft: false,
          showRight: false,
          mode,
          background: 'visible',
        }),
        ...iosItems,
        contentStyle: { backgroundColor: pageBackground },
      } as StackNavigationOptions;
    }

    return {
      ...edsPageRootScreenOptions,
      ...cregisTabContentWaveScreenOptions,
      headerShown: false,
      cardStyle: { backgroundColor: pageBackground, overflow: 'visible' },
    };
  }, [iosItems, mode, pageBackground, t]);
}