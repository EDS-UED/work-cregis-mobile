import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPx } from '@/utils/edsTheme';

export const MULTI_SIGN_ACTION_BUTTON = { alignSelf: 'stretch', width: '100%' } as const;

/** 多签页操作区 · 跟在交易信息之后。 */
export function MultiSignBottomChrome({ children }: { children: ReactNode }) {
  const { spacing } = useEdsTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        alignSelf: 'stretch',
        width: '100%',
        gap: edsPx(spacing['spacing-2']),
        paddingTop: edsPx(spacing['spacing-4']),
        paddingBottom: Math.max(insets.bottom, edsPx(spacing['spacing-4'])),
      }}
    >
      {children}
    </View>
  );
}
