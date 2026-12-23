import type { ApprovalProgressMember } from '@/scenes/home/detail-progress/approvalProgressMember.types';
import {
  findTeamMemberRow,
  teamMemberAvatarColorIndex,
  type TeamMemberRow,
} from '@/scenes/team/detail/teamMemberDetailMock';
import { maskEmail } from '@/utils/maskEmail';

export function approvalProgressMemberFromTeamRow(
  row: TeamMemberRow,
  patch: Partial<ApprovalProgressMember> = {},
): ApprovalProgressMember {
  return {
    name: row.name,
    emailMasked: maskEmail(row.email),
    avatarName: row.name,
    colorIndex: teamMemberAvatarColorIndex(row),
    ...patch,
  };
}

/** 按成员管理名册对齐姓名 / 脱敏邮箱 / 头像色（优先邮箱，其次姓名）。 */
export function alignApprovalProgressMember(
  member: ApprovalProgressMember,
  lookup?: { email?: string; name?: string },
): ApprovalProgressMember {
  const row = findTeamMemberRow({
    email: lookup?.email,
    name: lookup?.name ?? member.name,
  });
  if (!row) {
    return member;
  }
  return {
    ...member,
    name: row.name,
    emailMasked: maskEmail(row.email),
    avatarName: row.name,
    colorIndex: teamMemberAvatarColorIndex(row),
  };
}