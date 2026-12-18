import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPx } from '@/utils/edsTheme';
export type TransactionPasswordStrength = 'strong' | 'medium' | 'weak';

type StrengthColorToken = 'status-success' | 'status-warning' | 'status-danger' | 'material-card-deep';

const BAR_WIDTH = 4;
const BAR_HEIGHT = 14;
const BAR_COUNT = 3;

type PersonalCenterPasswordStrengthMeterProps = {
  strength: TransactionPasswordStrength;
};

function barToneForIndex(
  strength: TransactionPasswordStrength,
  index: number,
): StrengthColorToken {
  if (strength === 'strong') {
    return 'status-success';
  }
  if (strength === 'medium') {
    return index >= 1 ? 'status-warning' : 'material-card-deep';
  }
  return index === BAR_COUNT - 1 ? 'status-danger' : 'material-card-deep';
}

/** 交易密码强度 · 三竖条（宽 4 · 未点亮 `material-card-deep`）。 */
export function PersonalCenterPasswordStrengthMeter({
  strength,
}: PersonalCenterPasswordStrengthMeterProps) {
  const { colors, spacing } = useEdsTheme();
  const gap = edsPx(spacing['spacing-05']);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          gap,
        },
        bar: {
          width: BAR_WIDTH,
          height: BAR_HEIGHT,
          borderRadius: BAR_WIDTH / 2,
        },
      }),
    [gap],
  );

  return (
    <View style={styles.row} accessibilityRole="summary">
      {Array.from({ length: BAR_COUNT }, (_, index) => {
        const token = barToneForIndex(strength, index);
        const color =
          token === 'material-card-deep'
            ? String(colors['material-card-deep'])
            : String(colors[token]);
        return <View key={index} style={[styles.bar, { backgroundColor: color }]} />;
      })}
    </View>
  );
}