import { useMemo, type ComponentType } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { EgPageContentWaveScopeProvider } from '@/eds/page-content-reveal';
import { CregisTabBar } from '@/navigation/CregisTabBar';
import { collaborationTabScreenOptions } from '@/navigation/collaborationTabScreenOptions';
import {
  homeTabScreenOptions,
  transactionRecordsTabScreenOptions,
} from '@/navigation/homeTabScreenOptions';
import { walletTabScreenOptions } from '@/navigation/walletTabScreenOptions';
import { useTabBarPersistent } from '@/hooks/useTabBarPersistent';
import { shouldUseNativeRootTabBar } from '@/navigation/nativeEdsRuntime';
import { HomeTabHomeStackNavigator } from '@/navigation/HomeTabHomeStackNavigator';
import type { RootTabParamList } from '@/navigation/types';
import { useThemeColors } from '@/hooks/useEffectiveTheme';
import { tabStackWhenFocused } from '@/navigation/tabStackWhenFocused';
import { edsPageBackground } from '@/utils/edsTheme';

const Tab = createBottomTabNavigator<RootTabParamList>();

const WalletStack = tabStackWhenFocused(
  () =>
    require('@/navigation/stacks/AssetsStackNavigator').AssetsStackNavigator as ComponentType<object>,
);
const CollaborationStack = tabStackWhenFocused(
  () =>
    require('@/navigation/stacks/CollaborationStackNavigator')
      .CollaborationStackNavigator as ComponentType<object>,
);
const TransactionRecordsStack = tabStackWhenFocused(
  () =>
    require('@/navigation/TransactionRecordsHomeStackNavigator')
      .TransactionRecordsHomeStackNavigator as ComponentType<object>,
);

function RootTabNavigatorRn() {
  const colors = useThemeColors();
  const tabBarPersistent = useTabBarPersistent();
  const homeOptions = useMemo(() => homeTabScreenOptions(tabBarPersistent), [tabBarPersistent]);
  const walletOptions = useMemo(() => walletTabScreenOptions(tabBarPersistent), [tabBarPersistent]);
  const collaborationOptions = useMemo(
    () => collaborationTabScreenOptions(tabBarPersistent),
    [tabBarPersistent],
  );
  const transactionRecordsOptions = useMemo(
    () => transactionRecordsTabScreenOptions(tabBarPersistent),
    [tabBarPersistent],
  );

  return (
    <EgPageContentWaveScopeProvider enabled>
      <Tab.Navigator
        tabBar={(props) => <CregisTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: edsPageBackground(colors) },
          tabBarStyle: {
            position: 'absolute',
            backgroundColor: 'transparent',
            borderTopWidth: 0,
            elevation: 0,
          },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeTabHomeStackNavigator}
          options={homeOptions}
        />
        <Tab.Screen
          name="Wallet"
          component={WalletStack}
          options={(props) => ({ lazy: true, ...walletOptions(props) })}
        />
        <Tab.Screen
          name="Collaboration"
          component={CollaborationStack}
          options={(props) => ({ lazy: true, ...collaborationOptions(props) })}
        />
        <Tab.Screen
          name="TransactionRecords"
          component={TransactionRecordsStack}
          options={(props) => ({ lazy: true, ...transactionRecordsOptions(props) })}
        />
      </Tab.Navigator>
    </EgPageContentWaveScopeProvider>
  );
}

/** iOS 26+ 系统 Tab 条（EDS）；Android / iOS ≤25 走 RN `EgCregisTabBar`。 */
export function RootTabNavigator() {
  if (shouldUseNativeRootTabBar()) {
    const { RootTabNavigatorNativeTabs } =
      require('@/navigation/RootTabNavigatorNativeTabs') as typeof import('@/navigation/RootTabNavigatorNativeTabs');
    return <RootTabNavigatorNativeTabs />;
  }

  return <RootTabNavigatorRn />;
}
