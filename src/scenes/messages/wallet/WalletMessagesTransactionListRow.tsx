import { Text } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { useEdsTypography } from '@/hooks/useEdsTypography';
import { formatMessageAddressShort } from '@/scenes/messages/messagesFormat';
import type { MessageTransactionMock } from '@/scenes/messages/wallet/walletMessagesMock';
import { MessagesDataListRow } from '@/scenes/messages/MessagesDataListRow';
import { MessagesListLeadIcon } from '@/scenes/messages/MessagesListLeadIcon';

type MessagesTransactionListRowProps = {
  tx: MessageTransactionMock;
  timeLabel: string;
  unread?: boolean;
  onPress?: () => void;
};

/** 通知 · 交易 Tab · 币种行首 + 金额主文 + 发送/接收副文案。 */
export function MessagesTransactionListRow({
  tx,
  timeLabel,
  unread,
  onPress,
}: MessagesTransactionListRowProps) {
  const { t } = useTranslation();
  const text = useEdsTypography();
  const { mode, colors } = useEdsTheme();
  const secondaryColor = String(colors['text-base-secondary']);
  const amountA11y = `${tx.amount} ${tx.currency}`;

  const subtitle =
    tx.direction === 'send' ? (
      <Text
        style={[text.bodySmallSecondary, { color: secondaryColor }]}
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        <Text style={[text.bodySmallMedium, { color: secondaryColor }]}>
          {t('messages.txSend')}
        </Text>
        {` ${t('messages.txSendRoute', {
          from: formatMessageAddressShort(tx.addressFrom ?? ''),
          to: formatMessageAddressShort(tx.addressTo ?? ''),
        })}`}
      </Text>
    ) : (
      <Text
        style={[text.bodySmallSecondary, { color: secondaryColor }]}
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        <Text style={[text.bodySmallMedium, { color: secondaryColor }]}>
          {t('messages.txReceive')}
        </Text>
        {` ${t('messages.txReceiveDetail', {
          walletName: tx.walletName ?? '',
          address: formatMessageAddressShort(tx.walletAddress ?? ''),
        })}`}
      </Text>
    );

  return (
    <MessagesDataListRow
      accessibilityLabel={amountA11y}
      primary={`${tx.amount} ${tx.currency}`}
      timeLabel={timeLabel}
      subtitleNode={subtitle}
      lead={<MessagesListLeadIcon unread={unread} cryptoCurrency={tx.currency} />}
      onPress={onPress}
    />
  );
}