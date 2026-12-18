import { useCallback } from 'react';
import type { StackNavigationOptions } from '@react-navigation/stack';

import { shouldUseEgPageNativeStack } from '@/eds/page';
import { shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';
import { EgEdsAnimaPage } from '@/eds/page-motion';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPageCardBackground } from '@/utils/edsTheme';

import { edsPagePushedScreenOptions } from '@/navigation/screenOptions/edsPageStackNavigatorConfig';

/** RN 栈 — 禁系统栏；关闭由 `EgVerifyPage` · `egVerifyPageNavBar` 承载（与 Showcase `verify-demo` 一致）。 */
const RN_HIDDEN_STACK_HEADER = {
  headerShown: false,
  header: () => null,
} as const;

type ScreenOptionsProps = Parameters<ReturnType<typeof EgEdsAnimaPage>>[0];

/**
 * 验证单元 · 栈全屏页统一选项（`EgVerifyPage` + `EgVerify` · `layout="page"`）。
 * 对齐 eds-mobile `showcaseVerifyDemoScreenOptions`：motion-page 纵向 · 不叠栈顶关闭。
 */
export function useEgVerifyStackScreenOptions() {
  const { mode, colors } = useEdsTheme();
  const pageBackground = edsPageCardBackground(colors);

  return useCallback(
    (props: ScreenOptionsProps): StackNavigationOptions => {
      const nativePage = shouldUseEgPageNativeStack();
      const motion = EgEdsAnimaPage({
        direction: 'vertical',
        dragDismiss: true,
        mode,
        jsStack: !nativePage,
        stackHeader: 'none',
      })(props) as StackNavigationOptions;

      const bar = shouldUseEgNavBarNativeStack()
        ? { title: ' ' as const }
        : RN_HIDDEN_STACK_HEADER;

      return {
        ...edsPagePushedScreenOptions,
        ...bar,
        ...motion,
        /** 全屏页自管窗口 safe；避免栈首帧再垫底边（Showcase Verify 同配）。 */
        safeAreaInsets: { top: 0, right: 0, bottom: 0, left: 0 },
        contentStyle: { backgroundColor: pageBackground },
        cardStyle: { backgroundColor: pageBackground, overflow: 'visible' },
      };
    },
    [mode, pageBackground],
  );
}