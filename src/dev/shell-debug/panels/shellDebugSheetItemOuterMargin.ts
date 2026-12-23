import { useMemo } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPx } from '@/utils/edsTheme';

/**
 * Shell Debug Sheet · 横向 `spacing-0` 覆盖 EgSheets 默认 `spacing-5`（`EgItem` 贴卡片内缘）。
 * 底边距不覆盖，保留 DS 内容区默认 `spacing-12`。
 */
export function useShellDebugSheetItemOuterMarginStyle(): StyleProp<ViewStyle> {
  const { spacing } = useEdsTheme();
  const horizontalInset = edsPx(spacing['spacing-0']);
  return useMemo(
    () => ({
      paddingHorizontal: horizontalInset,
    }),
    [horizontalInset],
  );
}