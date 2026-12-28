import { type ParamListBase, type RouteProp } from '@react-navigation/native';

import {
  CREGIS_RN_TAB_BAR_STYLE,
  type HomeTabBarStyle,
} from '@/navigation/homeTabScreenOptions';
import { resolveTabBarStyleForTabScreen } from '@/navigation/tabBarVisibility';

/** Wallet Tab — 手机仅 `AssetsMain` 展示 TabBar。 */
export function walletTabScreenOptions(tabBarPersistent: boolean) {
  return ({ route }: { route: RouteProp<ParamListBase, string> }) => ({
    tabBarStyle: resolveTabBarStyleForTabScreen(
      'Wallet',
      route,
      CREGIS_RN_TAB_BAR_STYLE,
      tabBarPersistent,
    ) as HomeTabBarStyle,
  });
}

export function walletTabScreenOptionsNative(tabBarPersistent: boolean) {
  return ({ route }: { route: RouteProp<ParamListBase, string> }) => {
    const style = resolveTabBarStyleForTabScreen(
      'Wallet',
      route,
      undefined,
      tabBarPersistent,
    );
    return style ? { tabBarStyle: style } : {};
  };
}