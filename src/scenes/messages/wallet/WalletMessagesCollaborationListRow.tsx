import { useTranslation } from 'react-i18next';

import type { MessageCollaborationMock } from '@/scenes/messages/messagesCollaborationMock';
import { MessagesDataListRow } from '@/scenes/messages/MessagesDataListRow';
import { MessagesListLeadIcon } from '@/scenes/messages/MessagesListLeadIcon';
import { formatDisplayCryptoAmount } from '@/utils/formatTrimmedAmount';

type MessagesCollaborationListRowProps = {
  collab: MessageCollaborationMock;
  timeLabel: string;
  unread?: boolean;
  onPress?: () => void;
};

/** 通知 · 协作 Tab · 币种行首 + 金额 + 成员名副文案。 */
export function MessagesCollaborationListRow({
  collab,
  timeLabel,
  unread,
  onPress,
}: MessagesCollaborationListRowProps) {
  const { t } = useTranslation();
  const amountLabel = formatDisplayCryptoAmount(collab.amount);
  const amountA11y = `${amountLabel} ${collab.currency}`;

  return (
    <MessagesDataListRow
      accessibilityLabel={amountA11y}
      primary={`${amountLabel} ${collab.currency}`}
      timeLabel={timeLabel}
      subSegmentA={collab.memberName}
      subSegmentB={` ${t('messages.collabPaymentRequest')}`}
      boldSubA
      lead={<MessagesListLeadIcon unread={unread} cryptoCurrency={collab.currency} />}
      onPress={onPress}
    />
  );
}