import { useCallback } from 'react';
import type { StackNavigationOptions } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';

import { EgEdsAnimaPage, shouldUseEgEdsAnimaNativePage } from '@/eds/page-motion';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPagePushedScreenOptions } from '@/navigation/screenOptions/edsPageStackNavigatorConfig';
import { edsPageBackground } from '@/utils/edsTheme';

type ScreenOptionsProps = Parameters<ReturnType<typeof EgEdsAnimaPage>>[0];

/** 对比 · 主页排版 @ 39b93a5 — 交易记录 Tab 推入。 */
export function useCompareHomeLayout39ScreenOptions() {
  const { colors, mode } = useEdsTheme();
  const { t } = useTranslation();
  const pageBackground = edsPageBackground(colors);

  return useCallback(
    (props: ScreenOptionsProps): StackNavigationOptions => {
      const title = t('compare.homeLayout39Title');

      if (shouldUseEgEdsAnimaNativePage()) {
        const base = EgEdsAnimaPage({ mode })(props) as StackNavigationOptions;
        return {
          ...base,
          title,
          contentStyle: { backgroundColor: pageBackground },
        } as StackNavigationOptions;
      }

      return {
        title,
        ...edsPagePushedScreenOptions,
        headerShown: false,
        cardStyle: { backgroundColor: pageBackground, overflow: 'visible' },
      };
    },
    [mode, pageBackground, t],
  );
}