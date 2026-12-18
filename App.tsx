import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { enableFreeze } from 'react-native-screens';
import { SafeAreaProvider } from 'react-native-safe-area-context';

enableFreeze(true);

import { isShellDebugEnabled } from '@/dev/shell-debug/shellDebugEnabled';
import { ShellDebugPlatform } from '@/dev/shell-debug/ShellDebugPlatform';

import { CregisAppToast } from '@/scenes/shared/CregisAppToast';
import { CregisVerifyGate } from '@/scenes/shared/CregisVerifyGate';

import { AppProviders } from './src/providers/AppProviders';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  const shellDebug = isShellDebugEnabled();

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AppProviders>
          <View style={styles.appRoot}>
            <RootNavigator />
            <CregisVerifyGate />
            <CregisAppToast />
            {shellDebug ? <ShellDebugPlatform /> : null}
          </View>
        </AppProviders>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  appRoot: { flex: 1 },
});
