import { useMemo } from 'react';
import type { StackNavigationOptions } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';

import { shouldUseEgEdsAnimaNativePage } from '@/eds/page-motion';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPagePushedScreenOptions } from '@/navigation/screenOptions/edsPageStackNavigatorConfig';
import { edsPageBackground } from '@/utils/edsTheme';

function usePushedTitle(title: string): StackNavigationOptions {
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

/** 填写别名与地址。序号标题在页面内容里，保存放在底部。 */
export function useAddressEntryScreenOptions(): StackNavigationOptions {
  return usePushedTitle('#');
}

/** 已保存地址列表。取消、添加和标题由页面挂到顶栏。 */
export function useAddressBatchScreenOptions(): StackNavigationOptions {
  const { t } = useTranslation();
  return usePushedTitle(t('home.whitelist'));
}
