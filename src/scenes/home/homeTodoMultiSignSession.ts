import { defaultHomeTodoMinerFeeDraft } from '@/scenes/home/homeTodoMinerFee';
import type { HomeMultiSignSession } from '@/store/useHomeMultiSignStore';
import type { HomeTodoItem } from '@/store/useHomeStore';
import { useHomeStore } from '@/store';

/** 待办 · 多签发起人签名：交易密码通过后进入 `MultiSignInitiatorWait`。 */
export function buildHomeTodoInitiatorMultiSignSession(item: HomeTodoItem): HomeMultiSignSession {
  const home = useHomeStore.getState();
  const detail = item.detail;
  const thresholdM = item.signThresholdM ?? 2;
  const thresholdN = item.signThresholdN ?? 3;

  return {
    todoId: item.id,
    role: 'initiator',
    status: 'waiting',
    requiredCount: thresholdM,
    joinedCount: 1,
    thresholdM,
    thresholdN,
    amount: item.amount,
    currency: item.currency,
    businessType: detail.businessType,
    initiatorName: detail.initiatorName,
    senderAddress: detail.senderAddress,
    recipientAddress: detail.recipientAddress,
    minerFee: defaultHomeTodoMinerFeeDraft(item),
    mpcNetwork: 'asia-east',
    members: [
      {
        name: home.userDisplayName,
        email: home.accountEmail,
        colorIndex: home.userAvatarColorIndex,
        joined: true,
      },
      { name: 'Campos', email: 'bosscao@gmail.com', colorIndex: 0, joined: false },
      { name: 'Maya Chen', email: 'maya.chen@quant.inc', colorIndex: 2, joined: false },
    ],
  };
}