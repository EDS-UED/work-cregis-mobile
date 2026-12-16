import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';

import { EgGlassCapsule } from '@/eds/button-glass';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { CregisNavAction } from '@/scenes/shared/CregisSplitPage';

/** 分栏栏内顶栏 · 与 {@link NotificationDiffNavClearButton} 同源。 */
export function notificationDiffNavClearAction(t: TFunction, onPress?: () => void): CregisNavAction {
  const label = t('messages.clear');
  return { kind: 'text', label, accessibilityLabel: label, onPress };
}

type NotificationDiffNavClearButtonProps = {
  onPress?: () => void;
};

/** 通知 NavBar · 标记为已读（`EgGlassCapsule` 文本胶囊）。 */
export function NotificationDiffNavClearButton({ onPress }: NotificationDiffNavClearButtonProps) {
  const { t } = useTranslation();
  const { mode } = useEdsTheme();

  return (
    <EgGlassCapsule
      kind="text"
      size="md"
      mode={mode}
      label={t('messages.clear')}
      onPress={onPress}
      accessibilityLabel={t('messages.clear')}
      testID="messages-nav-clear"
    />
  );
}
