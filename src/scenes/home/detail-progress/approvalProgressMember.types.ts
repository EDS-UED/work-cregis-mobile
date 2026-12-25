import type { DetailProgressMemberDeviceInfo } from './detailProgressMemberDeviceInfo.types';

export type ApprovalProgressMember = {
  name: string;
  emailMasked: string;
  avatarName: string;
  /** 与团队「成员管理」列表一致的 `EgAvatar` 调色盘下标。 */
  colorIndex?: number;
  avatarVariant?: 'initials' | 'robot';
  hideEmail?: boolean;
  atDisplay?: string;
  deviceInfo?: DetailProgressMemberDeviceInfo;
  remark?: string;
};