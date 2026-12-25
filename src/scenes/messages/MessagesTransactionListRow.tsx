import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { formatMessageAddressShort } from '@/scenes/messages/messagesFormat';
import type { MessageTransactionMock } from '@/scenes/messages/messagesMock';
import { EgDataListPrimaryText, EgDataListReddot, EgDataListRow } from '@/eds/data-list';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';
import { formatDisplayCryptoAmount } from '@/utils/formatTrimmedAmount';

type MessagesTransactionListRowProps = {
  tx: MessageTransactionMock;
  timeLabel: string;
  unread?: boolean;
  onPress?: () => void;
};

/** 通知 · 交易列表行 · 金额 + 发送/接收副文案。行首图标不展示。 */
export function MessagesTransactionListRow({
  tx,
  timeLabel,
  unread,
  onPress,
}: MessagesTransactionListRowProps) {
  const { t } = useTranslation();
  const { mode, spacing, colors } = useEdsTheme();
  const layout = getDataListRowLayout(spacing);
  const mediaGap = edsPx(spacing['spacing-3']);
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
    <EgDataListRow
      mode={mode}
      accessibilityLabel={amountA11y}
      onPress={onPress}
      layout={layout}
      gap={mediaGap}
    >
      <View style={{ flex: 1, minWidth: 0, gap: edsPx(spacing['spacing-05']) }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: edsPx(spacing['spacing-2']),
            alignSelf: 'stretch',
          }}
        >
          <View
            style={{
              flex: 1,
              minWidth: 0,
              flexDirection: 'row',
              alignItems: 'baseline',
              flexWrap: 'wrap',
              gap: edsPx(spacing['spacing-2']),
            }}
          >
            <SceneText variant="bodySemibold">{amountLabel}</SceneText>
            <SceneText variant="bodySemibold">{tx.currency}</SceneText>
          </View>
          <SceneText variant="bodySmallTertiary">{timeLabel}</SceneText>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: edsPx(spacing['spacing-2']),
            alignSelf: 'stretch',
          }}
        >
          <View style={{ flex: 1, minWidth: 0 }}>{subtitle}</View>
          {unread ? (
            <EgDataListReddot mode={mode} accessibilityLabel={t('messages.unreadBadge')} />
          ) : null}
        </View>
      </View>
    </EgDataListRow>
  );
}
