import {
  getFocusedRouteNameFromRoute,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';

import {
  CREGIS_RN_TAB_BAR_STYLE,
  type HomeTabBarStyle,
} from '@/navigation/homeTabScreenOptions';
import type { AssetsStackParamList } from '@/navigation/types';

const TAB_BAR_HIDDEN_WALLET_STACK_ROUTES = new Set<keyof AssetsStackParamList>([
  'Messages',
  'MessagesCategory',
  'MessagesAnnouncement',
]);

export function resolveWalletTabBarStyle(
  route: RouteProp<ParamListBase, string>,
  visibleStyle?: HomeTabBarStyle,
  tabBarPersistent = false,
): HomeTabBarStyle | undefined {
  const focused = (getFocusedRouteNameFromRoute(route) ?? 'AssetsMain') as keyof AssetsStackParamList;
  if (!tabBarPersistent && TAB_BAR_HIDDEN_WALLET_STACK_ROUTES.has(focused)) {
    return { display: 'none' };
  }
  return visibleStyle;
}

/** Wallet 栈内页（含通知）— 按栈顶路由隐藏底部 Tab。 */
export function walletTabScreenOptions(tabBarPersistent: boolean) {
  return ({ route }: { route: RouteProp<ParamListBase, string> }) => ({
    tabBarStyle: resolveWalletTabBarStyle(route, CREGIS_RN_TAB_BAR_STYLE, tabBarPersistent),
  });
}

export function walletTabScreenOptionsNative(tabBarPersistent: boolean) {
  return ({ route }: { route: RouteProp<ParamListBase, string> }) => {
    const style = resolveWalletTabBarStyle(route, undefined, tabBarPersistent);
    return style ? { tabBarStyle: style } : {};
  };
}