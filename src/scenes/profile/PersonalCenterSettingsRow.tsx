import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  EgItem,
  EG_ITEM_TRAILING_GAP,
  EG_ITEM_TRAILING_ICON_COLOR,
  EG_ITEM_TRAILING_ICON_STROKE,
} from '@/eds/item';
import { EgSymbol } from '@/eds/profile-icons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { PersonalCenterItemLeadIcon } from '@/scenes/profile/PersonalCenterItemLeadIcon';
import { edsPx } from '@/utils/edsTheme';

type EgItemProps = ComponentProps<typeof EgItem>;

type PersonalCenterSettingsRowProps = {
  testID: string;
  iconName: string;
  label: string;
  showDivider?: boolean;
  onPress?: () => void;
  /** 箭头左侧附加区（状态文案、强度条等）。 */
  trailingAccessory?: ReactNode;
  showChevron?: boolean;
} & Pick<
  EgItemProps,
  'value' | 'trailingDisplay' | 'menuItems' | 'selectedMenuId' | 'onMenuSelect' | 'accessibilityLabel'
>;

/** 个人中心披露行 · `EgItem` · `padSize="lg"` · `symbol-md` 左图。 */
export function PersonalCenterSettingsRow({
  testID,
  iconName,
  label,
  showDivider = true,
  onPress,
  value,
  trailingDisplay = 'icon',
  menuItems,
  selectedMenuId,
  onMenuSelect,
  accessibilityLabel,
  trailingAccessory,
  showChevron = true,
}: PersonalCenterSettingsRowProps) {
  const { mode } = useEdsTheme();
  const isMenu = trailingDisplay === 'menu';
  const hasAccessory = trailingAccessory != null;
  const useCustomTrailing = hasAccessory;
  const trailingGap = edsPx(EG_ITEM_TRAILING_GAP);

  const trailing = useCustomTrailing ? (
    <View style={[styles.trailingRow, { gap: trailingGap }]}>
      {trailingAccessory}
      {showChevron && !isMenu ? (
        <EgSymbol
          name="eds-arrow-right-mini-ios"
          mode={mode}
          size="sm"
          strokeScaleToken={EG_ITEM_TRAILING_ICON_STROKE}
          strokeColorToken={EG_ITEM_TRAILING_ICON_COLOR}
          accessibilityLabel=""
        />
      ) : null}
    </View>
  ) : undefined;

  return (
    <EgItem
      mode={mode}
      testID={testID}
      icon={<PersonalCenterItemLeadIcon name={iconName} />}
      label={label}
      value={useCustomTrailing ? undefined : value}
      padSize="lg"
      trailingDisplay={useCustomTrailing ? 'custom' : trailingDisplay}
      trailing={trailing}
      trailingEnabled
      showChevron={!isMenu && !useCustomTrailing && showChevron}
      menuItems={menuItems}
      selectedMenuId={selectedMenuId}
      onMenuSelect={onMenuSelect}
      showDivider={showDivider}
      showPressFeedback={isMenu || onPress != null}
      onPress={isMenu ? () => undefined : (onPress ?? (() => undefined))}
      accessibilityLabel={accessibilityLabel ?? label}
    />
  );
}

const styles = StyleSheet.create({
  trailingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});