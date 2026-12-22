import type { DetailProgressMemberDeviceInfo } from './detailProgressMemberDeviceInfo.types';

export type ApprovalProgressMember = {
  name: string;
  emailMasked: string;
  avatarName: string;
  avatarVariant?: 'initials' | 'robot';
  hideEmail?: boolean;
  atDisplay?: string;
  deviceInfo?: DetailProgressMemberDeviceInfo;
  remark?: string;
};