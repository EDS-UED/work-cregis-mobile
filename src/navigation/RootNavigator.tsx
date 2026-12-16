import { CommonActions, NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GlassBlurScope } from '@/eds/glass';

import { AuthStackNavigator } from '@/navigation/stacks/AuthStackNavigator';
import { RootTabNavigator } from '@/navigation/RootTabNavigator';
import type { RootTabParamList } from '@/navigation/types';
import { SystemMessageSheet } from '@/scenes/home/SystemMessageSheet';
import { useEffectiveThemeMode } from '@/hooks/useEffectiveTheme';
import { useAuthStore } from '@/store';
import { createEdsNavigationTheme } from '@/utils/edsTheme';

export function RootNavigator() {
  const mode = useEffectiveThemeMode();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const navigationRef = useNavigationContainerRef<RootTabParamList>();

  const returnHome = useCallback(() => {
    if (!navigationRef.isReady()) {
      return;
    }
    navigationRef.dispatch(
      CommonActions.navigate({
        name: 'Home',
        params: { screen: 'HomeMain' },
      }),
    );
  }, [navigationRef]);

  return (
    <GlassBlurScope>
      <NavigationContainer
        key={isAuthenticated ? 'app' : 'auth'}
        ref={navigationRef}
        theme={createEdsNavigationTheme(mode)}
      >
        <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        {isAuthenticated ? (
          <>
            <RootTabNavigator />
            <SystemMessageSheet onReturnHome={returnHome} />
          </>
        ) : (
          <AuthStackNavigator />
        )}
      </NavigationContainer>
    </GlassBlurScope>
  );
}
