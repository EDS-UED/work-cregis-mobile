import { useRef, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { enableFreeze } from 'react-native-screens';
import { SafeAreaProvider } from 'react-native-safe-area-context';

enableFreeze(true);

import { isShellDebugEnabled } from '@/dev/shell-debug/shellDebugEnabled';
import { ShellDebugPlatform } from '@/dev/shell-debug/ShellDebugPlatform';

import { CregisAppToast } from '@/scenes/shared/CregisAppToast';
import { CregisMultiSignInviteHost } from '@/scenes/shared/CregisMultiSignInviteHost';
import { CregisMultiSignOverlayHost } from '@/scenes/shared/CregisMultiSignOverlayHost';
import { CregisVerifyGate } from '@/scenes/shared/CregisVerifyGate';

import { AppProviders } from './src/providers/AppProviders';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  const shellDebug = isShellDebugEnabled();
  const inspectRootRef = useRef<ComponentRef<typeof View>>(null);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AppProviders>
          <View style={styles.appRoot}>
            <View ref={inspectRootRef} style={styles.appRoot} collapsable={false}>
              <RootNavigator />
              <CregisMultiSignInviteHost />
              <CregisMultiSignOverlayHost />
              <CregisVerifyGate />
              <CregisAppToast />
            </View>
            {shellDebug ? <ShellDebugPlatform inspectRootRef={inspectRootRef} /> : null}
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
