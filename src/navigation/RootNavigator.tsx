import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { GlassBlurScope } from '@/eds/glass';

import { shellDebugNavigationRef } from '@/dev/shell-debug/shellDebugNavigation';
import { isShellDebugEnabled } from '@/dev/shell-debug/shellDebugEnabled';
import { AuthStackNavigator } from '@/navigation/stacks/AuthStackNavigator';
import { RootTabNavigator } from '@/navigation/RootTabNavigator';
import { useEffectiveThemeMode } from '@/hooks/useEffectiveTheme';
import { useAuthStore } from '@/store';
import { createEdsNavigationTheme } from '@/utils/edsTheme';

export function RootNavigator() {
  const mode = useEffectiveThemeMode();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const navigationRef = isShellDebugEnabled() ? shellDebugNavigationRef : undefined;

  return (
    <GlassBlurScope>
      <NavigationContainer
        key={isAuthenticated ? 'app' : 'auth'}
        ref={navigationRef}
        theme={createEdsNavigationTheme(mode)}
      >
        <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        {isAuthenticated ? <RootTabNavigator /> : <AuthStackNavigator />}
      </NavigationContainer>
    </GlassBlurScope>
  );
}