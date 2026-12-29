import {
  type NavigationState,
  type ParamListBase,
  type RouteProp,
} from '@react-navigation/native';

import {
  getFocusedRouteForTab,
  resolveTabBarStyleForTabScreen,
  shouldHideTabBarForActiveTab,
} from '@/navigation/tabBarVisibility';

export {
  getHomeStackFocusedRouteName,
  shouldHideTabBarForHomeStackRoute,
} from '@/navigation/tabBarVisibility';

/** 文档 / 栈登记用：非 `HomeMain` 的 Home 栈路由均需隐藏 Tab（手机竖屏）。 */
export const TAB_BAR_HIDDEN_HOME_STACK_ROUTES = new Set<string>([
  'AssetDistribution',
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
  'MessagesAnnouncement',
  'Scan',
  'AmlAutoRules',
  'AmlQueryRecords',
  'AmlManualQuery',
  'Whitelist',
  'AddressTokenSelect',
  'AddressEntry',
  'AddressBatch',
  'Blacklist',
  'MultiSignInitiatorWait',
  'MultiSignInviteDetail',
  'MultiSignParticipantWait',
  'MultiSignMinerFee',
  'MultiSignSigning',
]);

export const CREGIS_RN_TAB_BAR_STYLE = {
  position: 'absolute' as const,
  backgroundColor: 'transparent',
  borderTopWidth: 0,
  elevation: 0,
};

export type HomeTabBarStyle = typeof CREGIS_RN_TAB_BAR_STYLE | { display: 'none' };

/** 按当前 Tab 栈顶路由同步底部 Tab 显隐（供 `useHideTabBarForInnerPage` blur 等）。 */
export function applyHomeTabBarStyleForTabState(
  setOptions: (options: { tabBarStyle?: HomeTabBarStyle }) => void,
  tabState: NavigationState | undefined,
  visibleStyle: HomeTabBarStyle | undefined = CREGIS_RN_TAB_BAR_STYLE,
  tabBarPersistent = false,
) {
  if (shouldHideTabBarForActiveTab(tabState, tabBarPersistent)) {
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
  return resolveTabBarStyleForTabScreen(
    'Home',
    route,
    visibleStyle,
    tabBarPersistent,
  ) as HomeTabBarStyle | undefined;
}

/** Home Tab — 手机仅 `HomeMain` 展示 TabBar。 */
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

/** 交易记录 Tab · 与 Home 同栈 — 复用同一根屏判定。 */
export function transactionRecordsTabScreenOptions(tabBarPersistent: boolean) {
  return ({ route }: { route: RouteProp<ParamListBase, string> }) => ({
    tabBarStyle: resolveTabBarStyleForTabScreen(
      'TransactionRecords',
      route,
      CREGIS_RN_TAB_BAR_STYLE,
      tabBarPersistent,
    ) as HomeTabBarStyle,
  });
}

export function transactionRecordsTabScreenOptionsNative(tabBarPersistent: boolean) {
  return ({ route }: { route: RouteProp<ParamListBase, string> }) => {
    const style = resolveTabBarStyleForTabScreen(
      'TransactionRecords',
      route,
      undefined,
      tabBarPersistent,
    );
    return style ? { tabBarStyle: style } : {};
  };
}

/** 供诊断：当前 Home Tab 栈顶名 */
export function getHomeTabFocusedRouteName(tabState: NavigationState | undefined): string {
  return getFocusedRouteForTab(tabState, 'Home');
}