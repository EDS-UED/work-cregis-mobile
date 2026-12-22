import type { ApprovalProgressMember } from './approvalProgressMember.types';
import type { DetailApprovalProgressInput } from './detailApprovalProgress.types';
import type { HomeTodoItem, HomeTodoSheetDetail } from '@/store/useHomeStore';
import { maskEmail } from '@/utils/maskEmail';

const DEFAULT_DEVICE_INFO = {
  deviceType: 'MacOS(v3.6.0)',
  deviceId: 'AXSMJSAXJQ',
  ip: '203.0.113.10',
} as const;

function member(
  name: string,
  email: string,
  avatarName = name,
  atDisplay?: string,
): ApprovalProgressMember {
  return {
    name,
    emailMasked: maskEmail(email),
    avatarName,
    atDisplay,
    deviceInfo: atDisplay ? DEFAULT_DEVICE_INFO : undefined,
  };
}

function initiatorFromDetail(detail: HomeTodoSheetDetail): ApprovalProgressMember {
  return member(
    detail.initiatorName,
    detail.initiatorEmail,
    detail.initiatorName,
    '2027-12-23 02:23:00',
  );
}

/** 签名待办 · Desktop `signing-workflow` 演示（APAC + 财务已通过 → 待签名）。 */
export function buildSigningTodoDetailProgressInput(
  detail: HomeTodoSheetDetail,
): DetailApprovalProgressInput {
  const initiator = initiatorFromDetail(detail);
  const emily = member('Emily Stone', 'emilystone@gmail.com', 'Emily Stone');

  return {
    appliedAtDisplay: '2027-12-23 02:23:00',
    initiatorKind: 'member',
    initiatorDisplay: `${initiator.name} ${initiator.emailMasked}`,
    initiatorAtDisplay: '2027-12-23 02:23:00',
    initiatorMember: initiator,
    approvalNodes: [
      {
        title: 'Approval action',
        subtitle: 'APAC Business Group',
        statusLabel: 'Approval Passed',
        atDisplay: '2027-12-23 10:23:00',
        members: [
          { ...initiator, atDisplay: '2027-12-23 10:23:00', deviceInfo: DEFAULT_DEVICE_INFO },
          member('Emily Stone', 'emilystone@gmail.com', 'Emily Stone'),
          member('Frank', 'frankk@gmail.com'),
          member('Sophia Smith', 'sophiasmith@gmail.com', 'Cooper'),
        ],
      },
      {
        title: 'Approval action',
        subtitle: 'Finance Department',
        statusLabel: 'Approval Passed',
        atDisplay: '2027-12-23 10:25:00',
        members: [{ ...emily, atDisplay: '2027-12-23 10:25:00', deviceInfo: DEFAULT_DEVICE_INFO }],
      },
    ],
    signingThreshold: null,
    signingMode: 'single',
    signers: [member('Ethan Chen', 'ethanchen@gmail.com', 'Ethan Chen')],
    signatureAtDisplay: undefined,
  };
}

/** 待审批 · Desktop `approval-workflow` 演示（财务待审）。 */
export function buildApprovalTodoDetailProgressInput(
  detail: HomeTodoSheetDetail,
): DetailApprovalProgressInput {
  const initiator = initiatorFromDetail(detail);
  const emily = member('Emily Stone', 'emilystone@gmail.com', 'Emily Stone');
  const frank = member('Frank', 'frankk@gmail.com');

  return {
    appliedAtDisplay: '2027-12-23 02:23:00',
    initiatorKind: 'member',
    initiatorDisplay: `${initiator.name} ${initiator.emailMasked}`,
    initiatorAtDisplay: '2027-12-23 02:23:00',
    initiatorMember: initiator,
    approvalNodes: [
      {
        title: 'Approval action',
        subtitle: 'APAC Business Group',
        statusLabel: 'Approval Passed',
        atDisplay: '2027-12-23 10:23:00',
        members: [
          { ...initiator, atDisplay: '2027-12-23 10:23:00', deviceInfo: DEFAULT_DEVICE_INFO },
          member('Emily Stone', 'emilystone@gmail.com', 'Emily Stone'),
          member('Frank', 'frankk@gmail.com'),
          member('Sophia Smith', 'sophiasmith@gmail.com', 'Cooper'),
        ],
      },
      {
        title: 'Approval action',
        subtitle: 'Finance Department',
        statusLabel: 'Pending Approval',
        members: [emily, frank],
      },
    ],
    signingThreshold: null,
    signingMode: 'single',
    signers: [member('Ethan Chen', 'ethanchen@gmail.com', 'Ethan Chen')],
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