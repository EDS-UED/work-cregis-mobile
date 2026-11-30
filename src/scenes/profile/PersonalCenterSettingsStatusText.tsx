import type { ReactNode } from 'react';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { SceneText } from '@/scenes/shared/SceneText';
type PersonalCenterSettingsStatusTextProps = {
  children: ReactNode;
  colorToken: 'status-success' | 'status-danger' | 'status-warning' | 'text-base-tertiary';
};

export function PersonalCenterSettingsStatusText({
  children,
  colorToken,
}: PersonalCenterSettingsStatusTextProps) {
  const { colors } = useEdsTheme();

  return (
    <SceneText
      variant="bodySmall"
      numberOfLines={1}
      style={{ color: String(colors[colorToken]) }}
    >
      {children}
    </SceneText>
  );
}