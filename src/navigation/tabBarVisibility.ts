import {
  getFocusedRouteNameFromRoute,
  type NavigationState,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';

import type { RootTabParamList } from '@/navigation/types';

/** 竖屏手机：仅四 Tab 根屏展示 TabBar；折叠屏 / 平板（`tabBarPersistent`）全页展示（Scan 除外）。 */
export const TAB_BAR_ROOT_ROUTE_BY_TAB: Record<keyof RootTabParamList, string> = {
  Home: 'HomeMain',
  Wallet: 'AssetsMain',
  Collaboration: 'CollaborationList',
  TransactionRecords: 'HomeMain',
};

/** 折叠屏 Tab 常驻时仍隐藏（全屏相机等）。 */
const TAB_BAR_ALWAYS_HIDDEN_ROUTES = new Set<string>(['Scan']);

export function getActiveTabName(
  tabState: NavigationState | undefined,
): keyof RootTabParamList | undefined {
  if (!tabState?.routes?.length) return undefined;
  const route = tabState.routes[tabState.index ?? 0];
  return route?.name as keyof RootTabParamList | undefined;
}

export function getFocusedRouteForTab(
  tabState: NavigationState | undefined,
  tabName: keyof RootTabParamList,
): string {
  const tabRoute = tabState?.routes.find((route) => route.name === tabName);
  const fallback = TAB_BAR_ROOT_ROUTE_BY_TAB[tabName];
  if (!tabRoute) {
    return fallback;
  }
  return (getFocusedRouteNameFromRoute(tabRoute as RouteProp<ParamListBase, string>) ??
    fallback) as string;
}

export function shouldHideTabBar(
  tabName: keyof RootTabParamList,
  stackTopRoute: string,
  tabBarPersistent = false,
): boolean {
  if (TAB_BAR_ALWAYS_HIDDEN_ROUTES.has(stackTopRoute)) {
    return true;
  }
  if (tabBarPersistent) {
    return false;
  }
  return stackTopRoute !== TAB_BAR_ROOT_ROUTE_BY_TAB[tabName];
}

export function shouldHideTabBarForActiveTab(
  tabState: NavigationState | undefined,
  tabBarPersistent = false,
): boolean {
  const tabName = getActiveTabName(tabState);
  if (!tabName) {
    return false;
  }
  const focused = getFocusedRouteForTab(tabState, tabName);
  return shouldHideTabBar(tabName, focused, tabBarPersistent);
}

export function resolveTabBarStyleForTabScreen(
  tabName: keyof RootTabParamList,
  route: RouteProp<ParamListBase, string>,
  visibleStyle: { display?: 'none' } | object | undefined,
  tabBarPersistent = false,
): { display: 'none' } | object | undefined {
  const focused =
    (getFocusedRouteNameFromRoute(route) as string | undefined) ??
    TAB_BAR_ROOT_ROUTE_BY_TAB[tabName];
  if (shouldHideTabBar(tabName, focused, tabBarPersistent)) {
    return { display: 'none' };
  }
  return visibleStyle;
}

/** @deprecated 兼容旧名 · 等价 `getFocusedRouteForTab(state, 'Home')` */
export function getHomeStackFocusedRouteName(
  tabState: NavigationState | undefined,
): string {
  return getFocusedRouteForTab(tabState, 'Home');
}

/** @deprecated 兼容 · 等价 `shouldHideTabBar('Home', route, persistent)` */
export function shouldHideTabBarForHomeStackRoute(
  routeName: string,
  tabBarPersistent = false,
): boolean {
  return shouldHideTabBar('Home', routeName, tabBarPersistent);
}