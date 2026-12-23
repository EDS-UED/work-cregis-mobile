import type { ApprovalProgressMember } from './approvalProgressMember.types';
import type { DetailApprovalProgressInput } from './detailApprovalProgress.types';
import {
  alignApprovalProgressMember,
  approvalProgressMemberFromTeamRow,
} from './approvalProgressTeamMember';
import type { HomeTodoItem, HomeTodoSheetDetail } from '@/store/useHomeStore';
import { TEAM_MEMBER_ROWS } from '@/scenes/team/detail/teamMemberDetailMock';
import {
  approvalProgressInitiatorDisplay,
  approvalProgressMemberFromEmailFields,
} from '@/scenes/home/detail-progress/approvalProgressMemberDisplay';
const DEFAULT_DEVICE_INFO = {
  deviceType: 'MacOS(v3.6.0)',
  deviceId: 'AXSMJSAXJQ',
  ip: '203.0.113.10',
} as const;

/** 演示节点成员下标 · 与 `TEAM_MEMBER_ROWS` / 成员管理列表一致（中文名为主）。 */
const DEMO_TEAM_MEMBER_INDEX = {
  xunYu: 2,
  daChui: 3,
  buWan: 4,
  mengHuo: 5,
  chenXinghe: 8,
  gaoYuan: 10,
  suMian: 11,
  huoYan: 16,
} as const;

function member(
  name: string,
  email: string,
  avatarName = name,
  atDisplay?: string,
): ApprovalProgressMember {
  const trimmedEmail = email.trim();
  const hideEmail = trimmedEmail.length === 0;
  return alignApprovalProgressMember(
    {
      ...approvalProgressMemberFromEmailFields(name, email, { avatarName }),
      atDisplay,
      deviceInfo: atDisplay ? DEFAULT_DEVICE_INFO : undefined,
    },
    hideEmail ? { name } : { email: trimmedEmail, name },
  );
}

function memberFromTeamIndex(index: number, atDisplay?: string): ApprovalProgressMember {
  const row = TEAM_MEMBER_ROWS[index];
  if (!row) {
    return member('Member', 'member@example.com', undefined, atDisplay);
  }
  return approvalProgressMemberFromTeamRow(row, {
    atDisplay,
    deviceInfo: atDisplay ? DEFAULT_DEVICE_INFO : undefined,
  });
}

function initiatorFromDetail(detail: HomeTodoSheetDetail): ApprovalProgressMember {
  const base = member(
    detail.initiatorName,
    detail.initiatorEmail,
    detail.initiatorName,
    '2027-12-23 02:23:00',
  );
  if (base.colorIndex != null) {
    return base;
  }
  return { ...base, colorIndex: detail.initiatorColorIndex };
}

/** 签名待办 · Desktop `signing-workflow` 演示（APAC + 财务已通过 → 待签名）。 */
export function buildSigningTodoDetailProgressInput(
  detail: HomeTodoSheetDetail,
): DetailApprovalProgressInput {
  const initiator = initiatorFromDetail(detail);
  const apacApprover = memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.xunYu);
  const financeApprover = memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.chenXinghe);

  return {
    appliedAtDisplay: '2027-12-23 02:23:00',
    initiatorKind: 'member',
    initiatorDisplay: approvalProgressInitiatorDisplay(initiator),
    initiatorAtDisplay: '2027-12-23 02:23:00',
    initiatorMember: initiator,
    approvalNodes: [
      {
        title: 'Approval action',
        subtitle: 'APAC Business Group',
        statusLabel: 'Approval Passed',
        atDisplay: '2027-12-23 10:23:00',
        members: [
          {
            ...apacApprover,
            atDisplay: '2027-12-23 10:23:00',
            deviceInfo: DEFAULT_DEVICE_INFO,
          },
          memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.daChui),
          memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.buWan),
          memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.mengHuo),
        ],
      },
      {
        title: 'Approval action',
        subtitle: 'Finance Department',
        statusLabel: 'Approval Passed',
        atDisplay: '2027-12-23 10:25:00',
        members: [
          {
            ...financeApprover,
            atDisplay: '2027-12-23 10:25:00',
            deviceInfo: DEFAULT_DEVICE_INFO,
          },
        ],
      },
    ],
    signingThreshold: null,
    signingMode: 'single',
    signers: [memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.huoYan)],
    signatureAtDisplay: undefined,
  };
}

/** 待审批 · Desktop `approval-workflow` 演示（财务待审）。 */
export function buildApprovalTodoDetailProgressInput(
  detail: HomeTodoSheetDetail,
): DetailApprovalProgressInput {
  const initiator = initiatorFromDetail(detail);
  const apacApprover = memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.xunYu);
  const financePendingA = memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.gaoYuan);
  const financePendingB = memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.suMian);

  return {
    appliedAtDisplay: '2027-12-23 02:23:00',
    initiatorKind: 'member',
    initiatorDisplay: approvalProgressInitiatorDisplay(initiator),
    initiatorAtDisplay: '2027-12-23 02:23:00',
    initiatorMember: initiator,
    approvalNodes: [
      {
        title: 'Approval action',
        subtitle: 'APAC Business Group',
        statusLabel: 'Approval Passed',
        atDisplay: '2027-12-23 10:23:00',
        members: [
          {
            ...apacApprover,
            atDisplay: '2027-12-23 10:23:00',
            deviceInfo: DEFAULT_DEVICE_INFO,
          },
          memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.daChui),
          memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.buWan),
          memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.mengHuo),
        ],
      },
      {
        title: 'Approval action',
        subtitle: 'Finance Department',
        statusLabel: 'Pending Approval',
        members: [financePendingA, financePendingB],
      },
    ],
    signingThreshold: null,
    signingMode: 'single',
    signers: [memberFromTeamIndex(DEMO_TEAM_MEMBER_INDEX.huoYan)],
    signatureAtDisplay: undefined,
  };
}

export function resolveHomeTodoDetailProgressInput(
  item: HomeTodoItem,
): DetailApprovalProgressInput | null {
  if (item.detailProgressInput) {
    return item.detailProgressInput;
  }
  if (item.category === 'sign') {
    return buildSigningTodoDetailProgressInput(item.detail);
  }
  if (item.category === 'approval') {
    return buildApprovalTodoDetailProgressInput(item.detail);
  }
  return null;
}