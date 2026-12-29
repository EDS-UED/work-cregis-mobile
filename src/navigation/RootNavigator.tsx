import { CommonActions, NavigationContainer } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GlassBlurScope } from '@/eds/glass';

import {
  cregisNavigationRef,
  setCregisFocusedRouteName,
} from '@/navigation/cregisNavigationRef';
import { AuthStackNavigator } from '@/navigation/stacks/AuthStackNavigator';
import { RootTabNavigator } from '@/navigation/RootTabNavigator';
import { useEdsThemeEpoch } from '@/hooks/EdsThemeEpochContext';
import { SystemMessageSheet } from '@/scenes/home/SystemMessageSheet';
import { useEffectiveThemeMode } from '@/hooks/useEffectiveTheme';
import { useAuthStore } from '@/store';
import { createEdsNavigationTheme } from '@/utils/edsTheme';

export function RootNavigator() {
  const mode = useEffectiveThemeMode();
  const themeEpoch = useEdsThemeEpoch();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [onHomepage, setOnHomepage] = useState(false);

  const syncFocusedRoute = useCallback(() => {
    const routeName = cregisNavigationRef.getCurrentRoute()?.name;
    const rootState = cregisNavigationRef.getRootState();
    const tabName = rootState?.routes[rootState.index]?.name;
    setCregisFocusedRouteName(routeName);
    setOnHomepage(tabName === 'Home' && routeName === 'HomeMain');
  }, []);

  const returnHome = useCallback(() => {
    if (!cregisNavigationRef.isReady()) {
      return;
    }
    cregisNavigationRef.dispatch(
      CommonActions.navigate({
        name: 'Home',
        params: { screen: 'HomeMain' },
      }),
    );
  }, []);

  return (
    <GlassBlurScope key={`glass-${mode}-${themeEpoch}`}>
      <NavigationContainer
        key={isAuthenticated ? 'app' : 'auth'}
        ref={cregisNavigationRef}
        theme={createEdsNavigationTheme(mode)}
        onReady={syncFocusedRoute}
        onStateChange={syncFocusedRoute}
      >
        <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        {isAuthenticated ? (
          <>
            <RootTabNavigator />
            <SystemMessageSheet onHomepage={onHomepage} onReturnHome={returnHome} />
          </>
        ) : (
          <AuthStackNavigator />
        )}
      </NavigationContainer>
    </GlassBlurScope>
  );
}
