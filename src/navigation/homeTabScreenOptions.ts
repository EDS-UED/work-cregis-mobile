import {
  getFocusedRouteNameFromRoute,
  type NavigationState,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';

import type { HomeStackParamList } from '@/navigation/types';

export const TAB_BAR_HIDDEN_HOME_STACK_ROUTES = new Set<keyof HomeStackParamList>([
  'PersonalCenter',
  'ProfileEdit',
  'IdentityVerification',
  'AccountEmail',
  'ResetAccountEmail',
  'GoogleAuthenticator',
  'GoogleAuthenticatorPassword',
  'SetTransactionPassword',
  'LoginDevices',
  'MpcNetworkSettings',
  'About',
  'TeamCenter',
  'TeamCenterDetail',
  'Messages',
  'MessagesCategory',
  'Scan',
]);

/** 折叠屏 / 平板常驻 Tab 时仍隐藏（全屏相机）。 */
const TAB_BAR_ALWAYS_HIDDEN_HOME_STACK_ROUTES = new Set<keyof HomeStackParamList>(['Scan']);

export const CREGIS_RN_TAB_BAR_STYLE = {
  position: 'absolute' as const,
  backgroundColor: 'transparent',
  borderTopWidth: 0,
  elevation: 0,
};

export type HomeTabBarStyle = typeof CREGIS_RN_TAB_BAR_STYLE | { display: 'none' };

export function getHomeStackFocusedRouteName(
  tabState: NavigationState | undefined,
): keyof HomeStackParamList | 'HomeMain' {
  const homeRoute = tabState?.routes.find((route) => route.name === 'Home');
  if (!homeRoute) {
    return 'HomeMain';
  }
  return (getFocusedRouteNameFromRoute(homeRoute) ?? 'HomeMain') as
    | keyof HomeStackParamList
    | 'HomeMain';
}

/** `tabBarPersistent`（折叠屏 / 平板）时内页不隐藏，仅全屏相机等例外。 */
export function shouldHideTabBarForHomeStackRoute(
  routeName: string,
  tabBarPersistent = false,
): boolean {
  const route = routeName as keyof HomeStackParamList;
  if (TAB_BAR_ALWAYS_HIDDEN_HOME_STACK_ROUTES.has(route)) return true;
  return !tabBarPersistent && TAB_BAR_HIDDEN_HOME_STACK_ROUTES.has(route);
}

/** 按 Home 栈顶路由同步底部 Tab 显隐（供 `useHideTabBarForInnerPage` blur 等）。 */
export function applyHomeTabBarStyleForTabState(
  setOptions: (options: { tabBarStyle?: HomeTabBarStyle }) => void,
  tabState: NavigationState | undefined,
  visibleStyle: HomeTabBarStyle | undefined = CREGIS_RN_TAB_BAR_STYLE,
  tabBarPersistent = false,
) {
  const focused = getHomeStackFocusedRouteName(tabState);
  if (shouldHideTabBarForHomeStackRoute(focused, tabBarPersistent)) {
    setOptions({ tabBarStyle: { display: 'none' } });
    return;
  }
  setOptions({ tabBarStyle: visibleStyle });
}

export function resolveHomeTabBarStyle(
  route: RouteProp<ParamListBase, string>,
  visibleStyle?: HomeTabBarStyle,
  tabBarPersistent = false,
): HomeTabBarStyle | undefined {
  const focused = getFocusedRouteNameFromRoute(route) ?? 'HomeMain';
  if (shouldHideTabBarForHomeStackRoute(focused, tabBarPersistent)) {
    return { display: 'none' };
  }
  return visibleStyle;
}

/** Home 栈内页（含通知）— 按当前栈顶路由隐藏底部 Tab。 */
export function homeTabScreenOptions(tabBarPersistent: boolean) {
  return ({ route }: { route: RouteProp<ParamListBase, string> }) => ({
    tabBarStyle: resolveHomeTabBarStyle(route, CREGIS_RN_TAB_BAR_STYLE, tabBarPersistent),
  });
}

/** iOS 26+ 系统 Tab — 可见时不覆盖 `tabBarStyle`。 */
export function homeTabScreenOptionsNative(tabBarPersistent: boolean) {
  return ({ route }: { route: RouteProp<ParamListBase, string> }) => {
    const style = resolveHomeTabBarStyle(route, undefined, tabBarPersistent);
    return style ? { tabBarStyle: style } : {};
  };
}