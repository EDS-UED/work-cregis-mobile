import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { MessageCollaborationMock } from '@/scenes/messages/messagesCollaborationMock';
import { EgDataListPrimaryText, EgDataListReddot, EgDataListRow } from '@/eds/data-list';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';
import { formatDisplayCryptoAmount } from '@/utils/formatTrimmedAmount';

type MessagesCollaborationListRowProps = {
  collab: MessageCollaborationMock;
  timeLabel: string;
  unread?: boolean;
  onPress?: () => void;
};

/** 通知 · 协作 Tab · 单行副文案：成员名 `bodySmallStrong`（500）+ 业务说明。 */
export function MessagesCollaborationListRow({
  collab,
  timeLabel,
  unread,
  onPress,
}: MessagesCollaborationListRowProps) {
  const { t } = useTranslation();
  const { mode, spacing, colors } = useEdsTheme();
  const layout = getDataListRowLayout(spacing);
  const mediaGap = edsPx(spacing['spacing-3']);
  const secondaryColor = String(colors['text-base-secondary']);
  const amountLabel = formatDisplayCryptoAmount(collab.amount);
  const amountA11y = `${amountLabel} ${collab.currency}`;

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
            <SceneText variant="bodySemibold">{collab.currency}</SceneText>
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
          <SceneText
            variant="bodySmallSecondary"
            style={{ color: secondaryColor, flex: 1, minWidth: 0 }}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            <SceneText variant="bodySmallStrong">{collab.memberName}</SceneText>
            {` ${t('messages.collabPaymentRequest')}`}
          </SceneText>
          {unread ? (
            <EgDataListReddot mode={mode} accessibilityLabel={t('messages.unreadBadge')} />
          ) : null}
        </View>
      </View>
    </EgDataListRow>
  );
}
