import mobileTheme from '@/eds/tokens';

import { useEdsThemeEpoch } from '@/hooks/EdsThemeEpochContext';
import { useEffectiveThemeMode } from '@/hooks/useEffectiveTheme';
import { getCregisThemeColors } from '@/utils/edsTheme';

export function useEdsTheme() {
  const mode = useEffectiveThemeMode();
  useEdsThemeEpoch();

  return {
    mode,
    colors: getCregisThemeColors(mode),
    spacing: mobileTheme.spacing,
    typography: mobileTheme.typography.base,
  };
}
