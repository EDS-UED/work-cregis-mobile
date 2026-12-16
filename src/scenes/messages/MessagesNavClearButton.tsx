import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';

import { EgGlassCapsule } from '@/eds/button-glass';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { CregisNavAction } from '@/scenes/shared/CregisSplitPage';

/** 分栏栏内顶栏 · 文字操作留在「通知」标题旁，不进侧边工具栏。 */
export function messagesNavClearAction(t: TFunction, onPress?: () => void): CregisNavAction {
  const label = t('messages.clear');
  return { kind: 'text', label, accessibilityLabel: label, onPress };
}

type MessagesNavClearButtonProps = {
  onPress?: () => void;
};

/** 通知 NavBar · 全部已读。未读红点标在列表项图标右上角。 */
export function MessagesNavClearButton({ onPress }: MessagesNavClearButtonProps) {
  const { t } = useTranslation();
  const { mode } = useEdsTheme();
  const label = t('messages.clear');

  return (
    <EgGlassCapsule
      kind="text"
      size="md"
      mode={mode}
      label={label}
      onPress={onPress}
      accessibilityLabel={label}
      testID="messages-nav-clear"
    />
  );
}