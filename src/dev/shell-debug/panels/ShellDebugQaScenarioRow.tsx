import type { ShellDebugScenario } from '@/dev/shell-debug/shellDebugScenarioRegistry';
import { EgItem } from '@/eds/item';
import { useEdsTheme } from '@/hooks/useEdsTheme';

type ShellDebugQaScenarioRowProps = {
  scenario: ShellDebugScenario;
  onPress: () => void;
};

/** QA 场景行 · `EgItem`（无左侧 icon · 主文案 `medium` 字宽 · 副文本 · 无分割线）。 */
export function ShellDebugQaScenarioRow({ scenario, onPress }: ShellDebugQaScenarioRowProps) {
  const { mode } = useEdsTheme();
  const subtitle = scenario.description?.trim();

  return (
    <EgItem
      mode={mode}
      testID={`shell-debug-qa-${scenario.id}`}
      label={scenario.label}
      labelWeight="medium"
      subLabel={subtitle || undefined}
      padSize="md"
      trailingDisplay="icon"
      showChevron
      showDivider={false}
      showPressFeedback
      onPress={onPress}
      accessibilityLabel={scenario.label}
    />
  );
}