import { useTranslation } from 'react-i18next';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { SceneText } from '@/scenes/shared/SceneText';
import { formatMessageAddressShort } from '@/scenes/messages/messagesFormat';
import type { MessageTransactionMock } from '@/scenes/messages/wallet/walletMessagesMock';
import { MessagesDataListRow } from '@/scenes/messages/MessagesDataListRow';
import { MessagesListLeadIcon } from '@/scenes/messages/MessagesListLeadIcon';
import { formatDisplayCryptoAmount } from '@/utils/formatTrimmedAmount';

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
  const { colors } = useEdsTheme();
  const secondaryColor = String(colors['text-base-secondary']);
  const amountLabel = formatDisplayCryptoAmount(tx.amount);
  const amountA11y = `${amountLabel} ${tx.currency}`;

  const subtitle =
    tx.direction === 'send' ? (
      <SceneText
        variant="bodySmallSecondary"
        style={{ color: secondaryColor }}
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        <SceneText variant="bodySmallMedium" style={{ color: secondaryColor }}>
          {t('messages.txSend')}
        </SceneText>
        {` ${t('messages.txSendRoute', {
          from: formatMessageAddressShort(tx.addressFrom ?? ''),
          to: formatMessageAddressShort(tx.addressTo ?? ''),
        })}`}
      </SceneText>
    ) : (
      <SceneText
        variant="bodySmallSecondary"
        style={{ color: secondaryColor }}
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        <SceneText variant="bodySmallMedium" style={{ color: secondaryColor }}>
          {t('messages.txReceive')}
        </SceneText>
        {` ${t('messages.txReceiveDetail', {
          walletName: tx.walletName ?? '',
          address: formatMessageAddressShort(tx.walletAddress ?? ''),
        })}`}
      </SceneText>
    );

  return (
    <MessagesDataListRow
      accessibilityLabel={amountA11y}
      primary={`${amountLabel} ${tx.currency}`}
      timeLabel={timeLabel}
      subtitleNode={subtitle}
      lead={<MessagesListLeadIcon unread={unread} cryptoCurrency={tx.currency} />}
      onPress={onPress}
    />
  );
}