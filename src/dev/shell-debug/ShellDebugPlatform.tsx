import { StyleSheet, View } from 'react-native';

import { ShellDebugLauncher } from '@/dev/shell-debug/ShellDebugLauncher';
import { ShellDebugToolPanels } from '@/dev/shell-debug/ShellDebugToolPanels';

/**
 * 壳外调试层 · 固定于业务树之上（对齐 Desktop `ShellDebugPlatform.vue` · `pointer-events` 分轨）。
 */
export function ShellDebugPlatform() {
  return (
    <View style={styles.root} pointerEvents="box-none" collapsable={false}>
      <ShellDebugLauncher />
      <ShellDebugToolPanels />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 10_000,
    elevation: 10_000,
  },
});