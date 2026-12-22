import type { ComponentRef, RefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import { DevInspectHost } from '@/dev/shell-debug/inspect/DevInspectHost';
import { ShellDebugLauncher } from '@/dev/shell-debug/ShellDebugLauncher';
import { ShellDebugToolPanels } from '@/dev/shell-debug/ShellDebugToolPanels';

type ShellDebugPlatformProps = {
  inspectRootRef: RefObject<ComponentRef<typeof View> | null>;
};

/**
 * 壳外调试层 · 固定于业务树之上（对齐 Desktop `ShellDebugPlatform.vue` · `pointer-events` 分轨）。
 */
export function ShellDebugPlatform({ inspectRootRef }: ShellDebugPlatformProps) {
  return (
    <View style={styles.root} pointerEvents="box-none" collapsable={false}>
      <DevInspectHost inspectRootRef={inspectRootRef} />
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
