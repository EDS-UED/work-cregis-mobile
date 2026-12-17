import { useMemo } from 'react';
import { View } from 'react-native';

import type { ShellDebugScenario } from '@/dev/shell-debug/shellDebugScenarioRegistry';
import {
  EG_DATA_LIST_SUB_TEXT_MAX_LINES,
  EgDataListPrimaryText,
  EgDataListRow,
  EgDataListSubText,
} from '@/eds/data-list';
import { EgSymbol } from '@/eds/home-ui';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { LIST_ROW_CHEVRON_STROKE_TOKEN } from '@/scenes/shared/listDisclosureChevron';
import {
  getTeamCenterDataListRowLayout,
  teamCenterDataListMediaGap,
} from '@/scenes/team/teamCenterDataListLayout';
import { edsPx } from '@/utils/edsTheme';

type ShellDebugQaScenarioRowProps = {
  scenario: ShellDebugScenario;
  onPress: () => void;
};

/** QA 场景行 · 主 / 副文本 + 右箭头（团队中心 DL 同源）。 */
export function ShellDebugQaScenarioRow({ scenario, onPress }: ShellDebugQaScenarioRowProps) {
  const { mode, spacing } = useEdsTheme();
  const layout = useMemo(() => getTeamCenterDataListRowLayout(spacing), [spacing]);
  const subtitle = scenario.description?.trim() ?? '';

  return (
    <EgDataListRow
      mode={mode}
      accessibilityLabel={scenario.label}
      onPress={onPress}
      layout={layout}
      gap={teamCenterDataListMediaGap(spacing)}
    >
      <View
        style={{
          flex: 1,
          minWidth: 0,
          flexDirection: 'row',
          alignItems: 'center',
          gap: edsPx(spacing['spacing-8']),
        }}
      >
        <View
          style={{
            flex: 1,
            minWidth: 0,
            gap: edsPx(spacing['spacing-05']),
          }}
        >
          <EgDataListPrimaryText mode={mode} numberOfLines={2}>
            {scenario.label}
          </EgDataListPrimaryText>
          <EgDataListSubText
            mode={mode}
            segmentA={subtitle}
            segmentB=""
            numberOfLines={EG_DATA_LIST_SUB_TEXT_MAX_LINES}
            ellipsizeMode="tail"
          />
        </View>
        <EgSymbol
          name="eds-arrow-right-mini-ios"
          mode={mode}
          size="sm"
          strokeColorToken={LIST_ROW_CHEVRON_STROKE_TOKEN}
          accessibilityLabel=""
        />
      </View>
    </EgDataListRow>
  );
}