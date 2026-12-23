import type { ApprovalProgressMember } from '@/scenes/home/detail-progress/approvalProgressMember.types';
import { maskEmail } from '@/utils/maskEmail';

export function approvalProgressMemberHidesEmail(member: ApprovalProgressMember): boolean {
  return Boolean(member.hideEmail) || member.emailMasked.trim().length === 0;
}

/** 审批进度 · 发起人不得出现在审批人列表（邮箱优先，否则姓名）。 */
export function approvalProgressMembersAreSamePerson(
  a: ApprovalProgressMember,
  b: ApprovalProgressMember,
): boolean {
  const emailA = a.emailMasked.trim();
  const emailB = b.emailMasked.trim();
  if (emailA.length > 0 && emailB.length > 0 && emailA === emailB) {
    return true;
  }
  return a.name.trim() === b.name.trim();
}

/** 副文案 · `名称 (邮箱)`；API 项目名称等无邮箱时仅名称。 */
export function approvalProgressMemberCaption(member: ApprovalProgressMember): string {
  if (approvalProgressMemberHidesEmail(member)) {
    return member.name;
  }
  return `${member.name} (${member.emailMasked})`;
}

export function approvalProgressInitiatorDisplay(member: ApprovalProgressMember): string {
  if (approvalProgressMemberHidesEmail(member)) {
    return member.name;
  }
  return `${member.name} ${member.emailMasked}`;
}

export function approvalProgressMemberFromEmailFields(
  name: string,
  email: string,
  patch: Partial<ApprovalProgressMember> = {},
): ApprovalProgressMember {
  const trimmedEmail = email.trim();
  const hideEmail = trimmedEmail.length === 0;
  return {
    name,
    avatarName: patch.avatarName ?? name,
    emailMasked: hideEmail ? '' : maskEmail(trimmedEmail),
    hideEmail,
    ...patch,
  };
}