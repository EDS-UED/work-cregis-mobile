import { useMemo } from 'react';
import type { StackNavigationOptions } from '@react-navigation/stack';

import { shouldUseEgEdsAnimaNativePage } from '@/eds/page-motion';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPageBackground } from '@/utils/edsTheme';

import { edsPagePushedScreenOptions } from '@/navigation/screenOptions/edsPageStackNavigatorConfig';

export function useMultiSignScreenOptions(title: string): StackNavigationOptions {
  const { colors } = useEdsTheme();
  const pageBackground = edsPageBackground(colors);

  return useMemo(() => {
    if (shouldUseEgEdsAnimaNativePage()) {
      return {
        title,
        contentStyle: { backgroundColor: pageBackground },
      } as StackNavigationOptions;
    }
    return {
      title,
      ...edsPagePushedScreenOptions,
      cardStyle: { backgroundColor: pageBackground, overflow: 'visible' },
    };
  }, [pageBackground, title]);
}