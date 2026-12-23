import { useCallback } from 'react';
import type { StackNavigationOptions } from '@react-navigation/stack';

import { egVerifyScreenOptions } from '@/eds/verify';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPageCardBackground } from '@/utils/edsTheme';

import { edsPagePushedScreenOptions } from '@/navigation/screenOptions/edsPageStackNavigatorConfig';

type ScreenOptionsProps = {
  navigation: { goBack: () => void };
  route: { key?: string; name?: string };
};

/**
 * 验证单元 · 栈全屏页 — DS `egVerifyScreenOptions` + 业务页底色。
 */
export function useEgVerifyStackScreenOptions() {
  const { mode, colors } = useEdsTheme();
  const pageBackground = edsPageCardBackground(colors);
  const verifyOptions = egVerifyScreenOptions(mode);

  return useCallback(
    (props: ScreenOptionsProps): StackNavigationOptions => {
      return {
        ...edsPagePushedScreenOptions,
        ...verifyOptions(props),
        contentStyle: { backgroundColor: pageBackground },
        cardStyle: { backgroundColor: pageBackground, overflow: 'visible' },
      } as StackNavigationOptions;
    },
    [pageBackground, verifyOptions],
  );
}