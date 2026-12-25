import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { getEgNavBarChromeFade } from '@/eds/nav-bar';
import { EgSymbol } from '@/eds/home-ui';
import { useEgSheets } from '@/eds/sheets';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { useEdsTypography } from '@/hooks/useEdsTypography';
import { edsPx } from '@/utils/edsTheme';

type HomeTodoSheetScrollNavTitleProps = {
  amountLabel: string;
  cryptoSymbol: string | null;
  currency: string;
  heroCollapseScrollY: SharedValue<number>;
};

/** 待办 Sheet 滚动折叠 · 顶栏居中 · icon avatar-sm + 金额 body-small-heavy · gap spacing-05 · EdsSemanticAnima('fade')。 */
export function HomeTodoSheetScrollNavTitle({
  amountLabel,
  cryptoSymbol,
  currency,
  heroCollapseScrollY,
}: HomeTodoSheetScrollNavTitleProps) {
  const { mode, spacing } = useEdsTheme();
  const text = useEdsTypography();
  const { contentScrollOffset } = useEgSheets();
  const iconPx = edsPx(spacing['avatar-sm']);
  const gap = edsPx(spacing['spacing-05']);
  const amountStyle = useMemo(() => [text.bodySmallSemibold, styles.amount], [text.bodySmallSemibold]);
  const fadeTiming = useMemo(() => getEgNavBarChromeFade(), []);

  const opacity = useSharedValue(0);
  useAnimatedReaction(
    () => {
      const threshold = heroCollapseScrollY.value;
      if (threshold <= 0) {
        return 0;
      }
      return contentScrollOffset.value >= threshold ? 1 : 0;
    },
    (visible, prev) => {
      if (visible === prev) {
        return;
      }
      opacity.value = withTiming(visible, fadeTiming);
    },
    [fadeTiming],
  );

  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[styles.stack, { gap }, fadeStyle]}
      accessibilityRole="header"
      accessibilityLabel={amountLabel}
      pointerEvents="none"
    >
      {cryptoSymbol ? (
        <EgSymbol
          name={cryptoSymbol}
          mode={mode}
          displayPx={iconPx}
          accessibilityLabel={currency}
        />
      ) : (
        <Animated.Text style={[text.bodySmallMedium, styles.fallbackGlyph]}>
          {currency.slice(0, 1)}
        </Animated.Text>
      )}
      <Animated.Text style={amountStyle} numberOfLines={1} ellipsizeMode="tail">
        {amountLabel}
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stack: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '100%',
  },
  amount: {
    textAlign: 'center',
  },
  fallbackGlyph: {
    textAlign: 'center',
    minWidth: 20,
  },
});