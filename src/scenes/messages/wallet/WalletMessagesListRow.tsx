import type { ImageSourcePropType } from 'react-native';

import { MessagesDataListRow } from '@/scenes/messages/MessagesDataListRow';
import { MessagesListLeadIcon } from '@/scenes/messages/MessagesListLeadIcon';

type MessagesListRowProps = {
  title: string;
  subtitle: string;
  timeLabel: string;
  unread?: boolean;
  showArrow?: boolean;
  avatarLetter?: string;
  avatarName?: string;
  avatarSource?: ImageSourcePropType;
  avatarColorIndex?: number;
  leadSymbol?: string;
  leadSystemPlaceholder?: boolean;
  leadDangerRefuse?: boolean;
  onPress?: () => void;
};

/** 通知 · 通用模板行（公告 / 风控等）· 行首 `MessagesListLeadIcon`。 */
export function MessagesListRow({
  title,
  subtitle,
  timeLabel,
  unread,
  showArrow = false,
  avatarLetter,
  avatarName,
  avatarSource,
  avatarColorIndex,
  leadSymbol,
  leadSystemPlaceholder,
  leadDangerRefuse,
  onPress,
}: MessagesListRowProps) {
  return (
    <MessagesDataListRow
      accessibilityLabel={title}
      primary={title}
      timeLabel={timeLabel}
      subSegmentA={subtitle}
      subSegmentB=""
      lead={
        <MessagesListLeadIcon
          unread={unread}
          avatarLetter={avatarLetter}
          avatarName={avatarName}
          avatarSource={avatarSource}
          avatarColorIndex={avatarColorIndex}
          leadSymbol={leadSymbol}
          leadSystemPlaceholder={leadSystemPlaceholder}
          leadDangerRefuse={leadDangerRefuse}
        />
      }
      showDisclosure={showArrow}
      onPress={onPress}
    />
  );
}