import { useMemo } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPx } from '@/utils/edsTheme';

/** Shell Debug Sheet · `EgItem` 卡片区外描边 — `spacing-0`（0px），覆盖 EgSheets 默认 spacing-5。 */
export function useShellDebugSheetItemOuterMarginStyle(): StyleProp<ViewStyle> {
  const { spacing } = useEdsTheme();
  const inset = edsPx(spacing['spacing-0']);
  return useMemo(
    () => ({
      paddingHorizontal: inset,
      paddingBottom: inset,
    }),
    [inset],
  );
}