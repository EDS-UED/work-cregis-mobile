import { useTranslation } from 'react-i18next';

import { MessagesCollaborationListRow } from '@/scenes/messages/wallet/WalletMessagesCollaborationListRow';
import { MessagesListRow } from '@/scenes/messages/wallet/WalletMessagesListRow';
import { MessagesTeamActivityListRow } from '@/scenes/messages/wallet/WalletMessagesTeamActivityListRow';
import { MessagesTransactionListRow } from '@/scenes/messages/wallet/WalletMessagesTransactionListRow';
import type { MessageCategory, MessageListItemDef } from '@/scenes/messages/wallet/walletMessagesMock';
import { resolveNotificationCopy } from '@/scenes/messages/notificationExamples';

type MessagesCategoryListRowProps = {
  item: MessageListItemDef;
  category: MessageCategory;
  unread: boolean;
  onPress?: () => void;
  showArrow?: boolean;
};

/** 通知分类内页 · 按 Mock 载荷选用带头像/币种行首的列表行。 */
export function MessagesCategoryListRow({
  item,
  category,
  unread,
  onPress,
  showArrow,
}: MessagesCategoryListRowProps) {
  const { t, i18n } = useTranslation();

  if (item.teamActivity) {
    return (
      <MessagesTeamActivityListRow
        activity={item.teamActivity}
        timeLabel={item.timeHm}
        unread={unread}
        onPress={onPress}
      />
    );
  }

  if (item.collaboration) {
    return (
      <MessagesCollaborationListRow
        collab={item.collaboration}
        timeLabel={item.timeHm}
        unread={unread}
        onPress={onPress}
      />
    );
  }

  if (item.transaction) {
    return (
      <MessagesTransactionListRow
        tx={item.transaction}
        timeLabel={item.timeHm}
        unread={unread}
        onPress={onPress}
      />
    );
  }

  if (item.notice) {
    const copy = resolveNotificationCopy(item.notice.copy, i18n.language);
    return (
      <MessagesListRow
        title={copy.title}
        subtitle={category === 'announcement' ? '' : copy.body}
        timeLabel={item.timeHm}
        unread={unread}
        showArrow={showArrow}
        onPress={onPress}
        leadSystemPlaceholder={category === 'announcement'}
        leadSymbol={category === 'amlAlert' ? 'eds-alarm' : undefined}
      />
    );
  }

  const title = item.titleKey ? t(item.titleKey) : '';
  const subtitle = item.subtitleKey ? t(item.subtitleKey) : '';

  return (
    <MessagesListRow
      title={title}
      subtitle={subtitle}
      timeLabel={item.timeHm}
      unread={unread}
      showArrow={showArrow}
      onPress={onPress}
      avatarLetter={item.avatarLetter}
      avatarColorIndex={item.avatarColorIndex}
      leadSymbol={item.leadSymbol}
      leadSystemPlaceholder={category === 'announcement'}
    />
  );
}