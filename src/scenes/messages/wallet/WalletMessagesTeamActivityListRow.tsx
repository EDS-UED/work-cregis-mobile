import { useTranslation } from 'react-i18next';

import type { MessageTeamActivityMock } from '@/scenes/messages/messagesTeamActivityMock';
import { resolveTeamActivityCopy } from '@/scenes/messages/messagesTeamActivityCopy';
import { MessagesDataListRow } from '@/scenes/messages/MessagesDataListRow';
import { MessagesListLeadIcon } from '@/scenes/messages/MessagesListLeadIcon';

type MessagesTeamActivityListRowProps = {
  activity: MessageTeamActivityMock;
  timeLabel: string;
  unread?: boolean;
  onPress?: () => void;
};

function resolveTeamActivityLead(activity: MessageTeamActivityMock) {
  switch (activity.kind) {
    case 'inviteJoin':
    case 'teamDissolved':
      return {
        avatarName: activity.teamName,
        avatarColorIndex: activity.teamColorIndex,
        avatarSource: activity.teamAvatarSource,
      };
    case 'memberJoinedTeam':
    case 'memberJoinedWallet':
      return {
        avatarName: activity.memberName,
        avatarColorIndex: activity.memberColorIndex,
      };
    case 'removedFromTeam':
    case 'removedFromWallet':
      return { leadDangerRefuse: true as const };
    default:
      return {};
  }
}

/** 通知 · 团队动态 · 六种事件类型 + DS 行首头像。 */
export function MessagesTeamActivityListRow({
  activity,
  timeLabel,
  unread,
  onPress,
}: MessagesTeamActivityListRowProps) {
  const { t } = useTranslation();
  const { title, subtitle } = resolveTeamActivityCopy(activity, t);
  const lead = resolveTeamActivityLead(activity);

  return (
    <MessagesDataListRow
      accessibilityLabel={title || subtitle}
      primary={title}
      timeLabel={timeLabel}
      subSegmentA={subtitle}
      subSegmentB=""
      lead={<MessagesListLeadIcon unread={unread} {...lead} />}
      onPress={onPress}
    />
  );
}