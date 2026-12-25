import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { GlassBlurScope } from '@/eds/glass';

import {
  cregisNavigationRef,
  setCregisFocusedRouteName,
} from '@/navigation/cregisNavigationRef';
import { AuthStackNavigator } from '@/navigation/stacks/AuthStackNavigator';
import { RootTabNavigator } from '@/navigation/RootTabNavigator';
import { useEdsThemeEpoch } from '@/hooks/EdsThemeEpochContext';
import { useEffectiveThemeMode } from '@/hooks/useEffectiveTheme';
import { useAuthStore } from '@/store';
import { createEdsNavigationTheme } from '@/utils/edsTheme';

export function RootNavigator() {
  const mode = useEffectiveThemeMode();
  const themeEpoch = useEdsThemeEpoch();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return (
    <GlassBlurScope key={`glass-${mode}-${themeEpoch}`}>
      <NavigationContainer
        key={isAuthenticated ? 'app' : 'auth'}
        ref={cregisNavigationRef}
        theme={createEdsNavigationTheme(mode)}
        onReady={() => setCregisFocusedRouteName(cregisNavigationRef.getCurrentRoute()?.name)}
        onStateChange={() =>
          setCregisFocusedRouteName(cregisNavigationRef.getCurrentRoute()?.name)
        }
      >
        <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        {isAuthenticated ? <RootTabNavigator /> : <AuthStackNavigator />}
      </NavigationContainer>
    </GlassBlurScope>
  );
}