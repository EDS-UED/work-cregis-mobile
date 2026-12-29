import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { EgDataListRowPressable } from '@/eds/data-list';
import { EgSymbol } from '@/eds/home-ui';
import { useThemeColors } from '@/hooks/useEffectiveTheme';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  sheetChooserCardBackgroundColor,
  sheetChooserCardBorderRadius,
  sheetChooserCardCheckLeadingGap,
  sheetChooserCardPaddingHorizontal,
  sheetChooserCardPaddingVertical,
} from '@/scenes/shared/sheetChooserCardLayout';
import { edsPx } from '@/utils/edsTheme';

type SheetChooserCardProps = {
  accessibilityLabel: string;
  onPress: () => void;
  testID?: string;
  selected?: boolean;
  children: ReactNode;
};

/** Sheet 内可选中卡片壳 · 钱包切换 / 矿工费支付方式等共用。 */
export function SheetChooserCard({
  accessibilityLabel,
  onPress,
  testID,
  selected = false,
  children,
}: SheetChooserCardProps) {
  const colors = useThemeColors();
  const { mode, spacing } = useEdsTheme();

  const padH = sheetChooserCardPaddingHorizontal(spacing);
  const padV = sheetChooserCardPaddingVertical(spacing);
  const checkGap = sheetChooserCardCheckLeadingGap(spacing);
  const radius = sheetChooserCardBorderRadius(spacing);
  const checkIconPx = edsPx(spacing['symbol-md']);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        outer: {
          alignSelf: 'stretch',
        },
        shell: {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'stretch',
          borderRadius: radius,
          borderCurve: 'continuous',
          paddingHorizontal: padH,
          paddingVertical: padV,
        },
        body: {
          flex: 1,
          minWidth: 0,
        },
        checkSlot: {
          flexShrink: 0,
          marginLeft: checkGap,
          justifyContent: 'center',
        },
      }),
    [checkGap, padH, padV, radius],
  );

  return (
    <EgDataListRowPressable
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      testID={testID}
      style={styles.outer}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.shell,
            { backgroundColor: sheetChooserCardBackgroundColor(colors, pressed) },
          ]}
        >
          <View style={styles.body}>{children}</View>
          {selected ? (
            <View style={styles.checkSlot}>
              <EgSymbol
                name="eds-enable-fill"
                mode={mode}
                displayPx={checkIconPx}
                strokeColorToken="material-decor"
                accessibilityLabel=""
              />
            </View>
          ) : null}
        </View>
      )}
    </EgDataListRowPressable>
  );
}