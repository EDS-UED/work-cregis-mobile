import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { useShellDebugDevInspectStore } from '@/dev/shell-debug/useShellDebugDevInspectStore';
import { useShellDebugToolStore } from '@/dev/shell-debug/useShellDebugToolStore';
import { EgSheets } from '@/eds/sheets';
import { EgDecorButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

/** Dev · Inspect 开关占位（后续接点选 / Pin）。 */
export function ShellDebugDevPanel() {
  const { mode, spacing, colors } = useEdsTheme();
  const visible = useShellDebugToolStore((state) => state.activePanel === 'dev');
  const closePanel = useShellDebugToolStore((state) => state.closePanel);
  const inspectArmed = useShellDebugDevInspectStore((state) => state.inspectArmed);
  const setInspectArmed = useShellDebugDevInspectStore((state) => state.setInspectArmed);

  const toggleInspect = useCallback(() => {
    setInspectArmed(!inspectArmed);
  }, [inspectArmed, setInspectArmed]);

  if (!visible) {
    return null;
  }

  return (
    <EgSheets
      visible
      onDismiss={closePanel}
      mode={mode}
      detents={['medium', 'large']}
      initialDetent="medium"
      title="Dev"
      showTitle
      showRight
      dismissible
      showActions={false}
      {...cregisEgSheetsScrollEdgeProps}
    >
      <View style={[styles.stack, { gap: edsPx(spacing['spacing-3']) }]}>
        <SceneText variant="bodyMedium" style={{ color: String(colors['text-base-secondary']) }}>
          开发者检视：与业务浮层隔离，只读测量，不改 layout。
        </SceneText>
        <EgDecorButton
          label={inspectArmed ? 'Inspect · On' : 'Inspect · Off'}
          mode={mode}
          size="lg"
          figmaType="primary"
          style={styles.button}
          onPress={toggleInspect}
          testID="shell-debug-dev-inspect-toggle"
        />
        {inspectArmed ? (
          <SceneText variant="footnote" style={{ color: String(colors['text-base-tertiary']) }}>
            点选覆盖层将在此后接入（对齐 Desktop Dev Inspect）。
          </SceneText>
        ) : null}
      </View>
    </EgSheets>
  );
}

const styles = StyleSheet.create({
  stack: {
    width: '100%',
    alignSelf: 'stretch',
  },
  button: {
    alignSelf: 'stretch',
    width: '100%',
  },
});