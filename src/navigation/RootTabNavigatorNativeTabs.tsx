import { useCallback, useEffect, useMemo, useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { createNativeBottomTabNavigator } from '@react-navigation/bottom-tabs/unstable';

import { EgPageContentWaveScopeProvider } from '@/eds/page-content-reveal';
import { HomeTabHomeStackNavigator } from '@/navigation/HomeTabHomeStackNavigator';
import { TransactionRecordsHomeStackNavigator } from '@/navigation/TransactionRecordsHomeStackNavigator';
import { tabStackWhenFocused } from '@/navigation/tabStackWhenFocused';
import type { RootTabParamList } from '@/navigation/types';
import { cregisNativeTabBarScreenOptions } from '@/navigation/cregisNativeTabBarScreenOptions';
import { collaborationTabScreenOptionsNative } from '@/navigation/collaborationTabScreenOptions';
import {
  homeTabScreenOptionsNative,
  transactionRecordsTabScreenOptionsNative,
} from '@/navigation/homeTabScreenOptions';
import { walletTabScreenOptionsNative } from '@/navigation/walletTabScreenOptions';
import { useEdsThemeEpoch } from '@/hooks/EdsThemeEpochContext';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { useTabBarPersistent } from '@/hooks/useTabBarPersistent';
import { useTranslation } from 'react-i18next';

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
  const themeEpoch = useEdsThemeEpoch();
  const { i18n } = useTranslation();
  const tabBarPersistent = useTabBarPersistent();
  const nativeTabScreenOptions = useMemo(
    () => cregisNativeTabBarScreenOptions({ mode, language: i18n.language }),
    [i18n.language, mode],
  );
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
  const walletOptions = useMemo(
    () => walletTabScreenOptionsNative(tabBarPersistent),
    [tabBarPersistent],
  );
  const collaborationOptions = useMemo(
    () => collaborationTabScreenOptionsNative(tabBarPersistent),
    [tabBarPersistent],
  );
  const transactionRecordsOptions = useMemo(
    () => transactionRecordsTabScreenOptionsNative(tabBarPersistent),
    [tabBarPersistent],
  );

  return (
    <View style={styles.host} onLayout={landscapeLaunchRelayout ? onHostLayout : undefined}>
      <EgPageContentWaveScopeProvider enabled>
      <NativeTab.Navigator
        key={`native-tabs-${mode}-${themeEpoch}`}
        screenOptions={nativeTabScreenOptions}
      >
        <NativeTab.Screen
          name="Home"
          component={HomeTabHomeStackNavigator}
          options={homeOptions}
        />
        <NativeTab.Screen name="Wallet" component={WalletStack} options={walletOptions} />
        <NativeTab.Screen
          name="Collaboration"
          component={CollaborationStack}
          options={collaborationOptions}
        />
        <NativeTab.Screen
          name="TransactionRecords"
          component={TransactionRecordsStack}
          options={transactionRecordsOptions}
        />
      </NativeTab.Navigator>
      </EgPageContentWaveScopeProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
  },
});
