import {
  EgTabBar,
  EgTabBarBottomTabsDock,
  createEgCregisTabBarBottomTabsBinding,
  withCregisTabBarItems,
} from '@/eds/cregis-tab-bar';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useEdsThemeEpoch } from '@/hooks/EdsThemeEpochContext';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { appLocaleToCregisTabBarLabelLocale } from '@/navigation/cregisTabBarLocale';

/** Android / iOS ≤25 — RN 自定义 tabBar；iOS 26+ 走 `RootTabNavigator` 系统 Tab 条。 */
export function CregisTabBar({ state, navigation, descriptors }: BottomTabBarProps) {
  const { mode } = useEdsTheme();
  const themeEpoch = useEdsThemeEpoch();
  const { i18n } = useTranslation();
  const tabBarLocale = appLocaleToCregisTabBarLabelLocale(i18n.language);
  const items = useMemo(
    () => withCregisTabBarItems(tabBarLocale),
    [tabBarLocale],
  );
  const binding = createEgCregisTabBarBottomTabsBinding(state, navigation);
  const focusedOptions = descriptors[state.routes[state.index]!.key]?.options;
  if (StyleSheet.flatten(focusedOptions?.tabBarStyle)?.display === 'none') {
    return null;
  }

  return (
    <EgTabBarBottomTabsDock>
      <EgTabBar
        key={`cregis-tab-bar-${mode}-${themeEpoch}`}
        testID="cregis-tab-bar"
        mode={mode}
        items={items}
        selectionAccent="decor"
        {...binding}
      />
    </EgTabBarBottomTabsDock>
  );
}
