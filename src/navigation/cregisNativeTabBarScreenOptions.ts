import { CREGIS_TAB_BAR_NATIVE_TABS, cregisTabBarLabel } from '@/eds/cregis-tab-bar';
import type { CregisTabBarLabelLocale } from '@/eds/cregis-tab-bar';
import type { ThemeMode } from '@/eds/theme';
import {
  appLocaleToCregisTabBarLabelLocale,
  cregisTabBarLabelKeyForRoute,
} from '@/navigation/cregisTabBarLocale';
import { getCregisThemeColors } from '@/utils/edsTheme';

/** iOS 26+ 系统 Tab — 选中 tint 对齐 `--material-decor`。 */
export function cregisNativeTabBarScreenOptions({
  mode = 'light',
  language,
}: { mode?: ThemeMode; language?: string } = {}) {
  const activeTint = String(getCregisThemeColors(mode)['material-decor']);
  const tabBarLocale: CregisTabBarLabelLocale = appLocaleToCregisTabBarLabelLocale(
    language ?? 'en-US',
  );
  return ({ route }: { route: { name: string } }) => {
    const tab = CREGIS_TAB_BAR_NATIVE_TABS.find((t) => t.routeName === route.name);
    const src = tab?.icon?.src;
    const labelKey = cregisTabBarLabelKeyForRoute(route.name);
    const title =
      labelKey != null ? cregisTabBarLabel(labelKey, tabBarLocale) : (tab?.label ?? route.name);
    return {
      title,
      headerShown: false as const,
      tabBarIcon: ({ focused }: { focused: boolean }) => ({
        type: 'image' as const,
        source: (focused ? src?.selected : src?.default) ?? 0,
      }),
      tabBarActiveTintColor: activeTint,
    };
  };
}
