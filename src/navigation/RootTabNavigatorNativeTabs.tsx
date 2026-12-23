import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { createNativeBottomTabNavigator } from '@react-navigation/bottom-tabs/unstable';

import { HomeTabHomeStackNavigator } from '@/navigation/HomeTabHomeStackNavigator';
import { TransactionRecordsHomeStackNavigator } from '@/navigation/TransactionRecordsHomeStackNavigator';
import { tabStackWhenFocused } from '@/navigation/tabStackWhenFocused';
import type { RootTabParamList } from '@/navigation/types';
import { cregisNativeTabBarScreenOptions } from '@/navigation/cregisNativeTabBarScreenOptions';
import { homeTabScreenOptionsNative } from '@/navigation/homeTabScreenOptions';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { useTabBarPersistent } from '@/hooks/useTabBarPersistent';

const NativeTab = createNativeBottomTabNavigator<RootTabParamList>();

const WalletStack = tabStackWhenFocused(
  () =>
    require('@/navigation/stacks/AssetsStackNavigator').AssetsStackNavigator,
);
const CollaborationStack = tabStackWhenFocused(
  () =>
    require('@/navigation/stacks/CollaborationStackNavigator')
      .CollaborationStackNavigator,
);
const TransactionRecordsStack = tabStackWhenFocused(
  () =>
    require('@/navigation/TransactionRecordsHomeStackNavigator')
      .TransactionRecordsHomeStackNavigator,
);

/** iOS 26+ 系统 Tab — 独立文件，Android 不 import（避免 Native Tabs 原生模块在 Expo Go 闪退）。 */
export function RootTabNavigatorNativeTabs() {
  const { mode } = useEdsTheme();
  const tabBarPersistent = useTabBarPersistent();
  const [landscapeLaunchRelayout, setLandscapeLaunchRelayout] = useState(() => {
    const { width, height } = Dimensions.get('window');
    return width > height;
  });
  /** 系统 Tab 原生视图挂载并完成首次布局后再显示 — 固定延时在冷启动较慢时早于挂载、切换无效。 */
  const [hostLaidOut, setHostLaidOut] = useState(false);
  const onHostLayout = useCallback(() => setHostLaidOut(true), []);
  useEffect(() => {
    if (!landscapeLaunchRelayout || !hostLaidOut) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setLandscapeLaunchRelayout(false));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [hostLaidOut, landscapeLaunchRelayout]);
  const homeOptions = useMemo(
    () =>
      landscapeLaunchRelayout
        ? { tabBarStyle: { display: 'none' as const } }
        : homeTabScreenOptionsNative(tabBarPersistent),
    [landscapeLaunchRelayout, tabBarPersistent],
  );

  return (
    <View style={styles.host} onLayout={landscapeLaunchRelayout ? onHostLayout : undefined}>
      <NativeTab.Navigator screenOptions={cregisNativeTabBarScreenOptions({ mode })}>
        <NativeTab.Screen
          name="Home"
          component={HomeTabHomeStackNavigator}
          options={homeOptions}
        />
        <NativeTab.Screen name="Wallet" component={WalletStack} />
        <NativeTab.Screen name="Collaboration" component={CollaborationStack} />
        <NativeTab.Screen name="TransactionRecords" component={TransactionRecordsStack} />
      </NativeTab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
  },
});
