import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { readShellDebugRouteName } from '@/dev/shell-debug/shellDebugNavigation';
import { useShellDebugSheetItemOuterMarginStyle } from '@/dev/shell-debug/panels/shellDebugSheetItemOuterMargin';
import {
  listShellDebugBusinessScenariosForRoute,
  listShellDebugCommonScenarios,
  type ShellDebugScenario,
} from '@/dev/shell-debug/shellDebugScenarioRegistry';
import { useShellDebugToolStore } from '@/dev/shell-debug/useShellDebugToolStore';
import { ShellDebugQaScenarioRow } from '@/dev/shell-debug/panels/ShellDebugQaScenarioRow';
import { EgDataList, EgDataListMessage } from '@/eds/data-list';
import { EgSegmentedControl, type EgSegmentedControlSegment } from '@/eds/segmented-control';
import { EgSheets } from '@/eds/sheets';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPx } from '@/utils/edsTheme';

type QaScopeId = 'business' | 'common';

const QA_SCOPE_SEGMENTS: EgSegmentedControlSegment[] = [
  { id: 'business', label: '业务态' },
  { id: 'common', label: '通用态' },
];

const QA_SCOPE_INDEX: Record<QaScopeId, number> = {
  business: 0,
  common: 1,
};

/**
 * QA · 业务态 / 通用态（`EgSegmentedControl` + `EgDataList`）。
 */
export function ShellDebugQaPanel() {
  const { mode, spacing } = useEdsTheme();
  const contentStyle = useShellDebugSheetItemOuterMarginStyle();
  const visible = useShellDebugToolStore((state) => state.activePanel === 'qa');
  const closePanel = useShellDebugToolStore((state) => state.closePanel);
  const [scopeId, setScopeId] = useState<QaScopeId>('business');
  const routeName = useMemo(() => readShellDebugRouteName(), [visible]);

  const commonScenarios = useMemo(() => listShellDebugCommonScenarios(), [visible]);
  const businessScenarios = useMemo(
    () => listShellDebugBusinessScenariosForRoute(routeName),
    [routeName, visible],
  );

  const scenarios = scopeId === 'business' ? businessScenarios : commonScenarios;

  const segmentedHorizontalInset = edsPx(spacing['spacing-5']);
  const listInset = edsPx(spacing['spacing-0']);
  const rowGap = edsPx(spacing['spacing-1']);
  const scopeSelectedIndex = QA_SCOPE_INDEX[scopeId];

  const afterScenario = useCallback(() => {
    closePanel();
  }, [closePanel]);

  const onRunScenario = useCallback(
    (scenario: ShellDebugScenario) => {
      void Promise.resolve(scenario.apply()).finally(afterScenario);
    },
    [afterScenario],
  );

  const emptyMessage =
    scopeId === 'business'
      ? '当前页暂无场景。'
      : "暂无场景 · 在 `shell-debug/scenarios` 注册 `pageKey: '*'`。";

  return (
    <EgSheets
      visible={visible}
      onDismiss={closePanel}
      mode={mode}
      detents={['medium', 'large']}
      initialDetent="medium"
      title={`QA · ${routeName}`}
      showTitle
      showRight
      dismissible
      showActions={false}
      contentStyle={contentStyle}
    >
      <View style={[styles.stack, { gap: edsPx(spacing['spacing-3']) }]}>
        <View style={{ marginHorizontal: segmentedHorizontalInset }}>
          <EgSegmentedControl
            mode={mode}
            size="lg"
            widthMode="fill"
            segments={QA_SCOPE_SEGMENTS}
            selectedIndex={scopeSelectedIndex}
            onSelect={(_index, segment) => setScopeId(segment.id as QaScopeId)}
            testID="shell-debug-qa-scope"
            accessibilityLabel="QA scope"
          />
        </View>

        <EgDataList sceneContentInset={listInset} rowGap={rowGap}>
          {scenarios.length === 0 ? (
            <EgDataListMessage mode={mode}>{emptyMessage}</EgDataListMessage>
          ) : (
            scenarios.map((scenario) => (
              <ShellDebugQaScenarioRow
                key={scenario.id}
                scenario={scenario}
                onPress={() => onRunScenario(scenario)}
              />
            ))
          )}
        </EgDataList>
      </View>
    </EgSheets>
  );
}

const styles = StyleSheet.create({
  stack: {
    width: '100%',
    alignSelf: 'stretch',
  },
});