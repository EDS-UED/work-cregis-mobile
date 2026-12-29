import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  readShellDebugPageKey,
  SHELL_DEBUG_HOME_TODO_PAGE_LABEL_KEYS,
} from '@/dev/shell-debug/shellDebugNavigation';
import { useShellDebugSheetItemOuterMarginStyle } from '@/dev/shell-debug/panels/shellDebugSheetItemOuterMargin';
import {
  listShellDebugBusinessScenariosForRoute,
  listShellDebugCommonScenarios,
  type ShellDebugScenario,
} from '@/dev/shell-debug/shellDebugScenarioRegistry';
import { useShellDebugToolStore } from '@/dev/shell-debug/useShellDebugToolStore';
import { ShellDebugQaScenarioRow } from '@/dev/shell-debug/panels/ShellDebugQaScenarioRow';
import { EgSymbol } from '@/eds/home-ui';
import { EgItemGroup } from '@/eds/item';
import { EgSegmentedControl, type EgSegmentedControlSegment } from '@/eds/segmented-control';
import { EgSheets } from '@/eds/sheets';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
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
  const { t } = useTranslation();
  const routeName = useMemo(() => readShellDebugPageKey(), [visible]);
  const pageLabelKey = SHELL_DEBUG_HOME_TODO_PAGE_LABEL_KEYS[routeName];
  const pageLabel = pageLabelKey ? t(pageLabelKey) : routeName;

  const commonScenarios = useMemo(() => listShellDebugCommonScenarios(), [visible]);
  const businessScenarios = useMemo(
    () => listShellDebugBusinessScenariosForRoute(routeName),
    [routeName, visible],
  );

  const scenarios = scopeId === 'business' ? businessScenarios : commonScenarios;

  const segmentedHorizontalInset = edsPx(spacing['spacing-5']);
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
      title={`QA · ${pageLabel}`}
      showTitle
      showRight
      dismissible
      showActions={false}
      {...cregisEgSheetsScrollEdgeProps}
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

        {scenarios.length === 0 ? (
          <View
            style={[
              styles.emptyCenter,
              { paddingHorizontal: edsPx(spacing['spacing-5']) },
            ]}
            accessibilityRole="image"
            accessibilityLabel="暂无场景"
          >
            <EgSymbol
              name="eds-coffee"
              mode={mode}
              displayPx={edsPx(spacing['avatar-xl'])}
              strokeColorToken="stroke-divider-deep"
              accessibilityLabel=""
            />
          </View>
        ) : (
          <EgItemGroup mode={mode} style={styles.qaItemGroup} testID="shell-debug-qa-scenarios">
            {scenarios.map((scenario) => (
              <ShellDebugQaScenarioRow
                key={scenario.id}
                scenario={scenario}
                onPress={() => onRunScenario(scenario)}
              />
            ))}
          </EgItemGroup>
        )}
      </View>
    </EgSheets>
  );
}

const styles = StyleSheet.create({
  stack: {
    width: '100%',
    alignSelf: 'stretch',
  },
  qaItemGroup: {
    marginHorizontal: 0,
    marginVertical: 0,
  },
  emptyCenter: {
    flexGrow: 1,
    minHeight: 240,
    justifyContent: 'center',
    alignItems: 'center',
  },
});