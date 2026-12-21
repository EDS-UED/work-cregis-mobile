import { useCallback } from 'react';
import { useFocusEffect, useNavigation, type NavigationState } from '@react-navigation/native';

import { applyHomeTabBarStyleForTabState, CREGIS_RN_TAB_BAR_STYLE } from '@/navigation/homeTabScreenOptions';
import { shouldUseNativeRootTabBar } from '@/navigation/nativeEdsRuntime';
import {
  getActiveTabName,
  getFocusedRouteForTab,
  shouldHideTabBar,
} from '@/navigation/tabBarVisibility';
import type { RootTabParamList } from '@/navigation/types';
import { useTabBarPersistent } from '@/hooks/useTabBarPersistent';

type NavWithParent = {
  getParent: () => NavWithParent | undefined;
  getState: () => { type?: string } | undefined;
  setOptions: (options: { tabBarStyle?: object }) => void;
};

function findTabNavigator(navigation: NavWithParent): NavWithParent | undefined {
  let tab: NavWithParent | undefined = navigation.getParent();
  while (tab && tab.getState()?.type !== 'tab') {
    tab = tab.getParent();
  }
  return tab;
}

/**
 * Stack 子页 — 手机竖屏聚焦隐藏 Tab；折叠屏 / 平板 Tab 全页常驻（`useTabBarPersistent`）不隐藏。
 * 与 `homeTabScreenOptions` 等同源 · 按**当前 Tab** 根路由白名单判定。
 */
export function useHideTabBarForInnerPage(enabled: boolean) {
  const navigation = useNavigation();
  const tabBarPersistent = useTabBarPersistent();

  useFocusEffect(
    useCallback(() => {
      if (!enabled || tabBarPersistent) return;
      const tab = findTabNavigator(navigation as NavWithParent);
      if (!tab) return;

      const tabState = tab.getState() as NavigationState | undefined;
      const activeTab = getActiveTabName(tabState) ?? ('Home' as keyof RootTabParamList);
      const focused = getFocusedRouteForTab(tabState, activeTab);
      if (shouldHideTabBar(activeTab, focused, tabBarPersistent)) {
        return;
      }

      tab.setOptions({ tabBarStyle: { display: 'none' } });

      return () => {
        applyHomeTabBarStyleForTabState(
          (options) => tab.setOptions(options),
          tab.getState() as NavigationState | undefined,
          shouldUseNativeRootTabBar() ? undefined : CREGIS_RN_TAB_BAR_STYLE,
          tabBarPersistent,
        );
      };
    }, [enabled, navigation, tabBarPersistent]),
  );
}