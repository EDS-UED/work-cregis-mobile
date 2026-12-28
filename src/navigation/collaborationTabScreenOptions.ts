import { type ParamListBase, type RouteProp } from '@react-navigation/native';

import {
  CREGIS_RN_TAB_BAR_STYLE,
  type HomeTabBarStyle,
} from '@/navigation/homeTabScreenOptions';
import { resolveTabBarStyleForTabScreen } from '@/navigation/tabBarVisibility';

/** Collaboration Tab — 手机仅 `CollaborationList` 展示 TabBar。 */
export function collaborationTabScreenOptions(tabBarPersistent: boolean) {
  return ({ route }: { route: RouteProp<ParamListBase, string> }) => ({
    tabBarStyle: resolveTabBarStyleForTabScreen(
      'Collaboration',
      route,
      CREGIS_RN_TAB_BAR_STYLE,
      tabBarPersistent,
    ) as HomeTabBarStyle,
  });
}

export function collaborationTabScreenOptionsNative(tabBarPersistent: boolean) {
  return ({ route }: { route: RouteProp<ParamListBase, string> }) => {
    const style = resolveTabBarStyleForTabScreen(
      'Collaboration',
      route,
      undefined,
      tabBarPersistent,
    );
    return style ? { tabBarStyle: style } : {};
  };
}