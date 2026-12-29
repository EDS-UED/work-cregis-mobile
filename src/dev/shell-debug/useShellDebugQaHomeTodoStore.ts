import { create } from 'zustand';

import type { HomeTodoApprovalActionResult } from '@/scenes/home/homeTodoApproval';

export type ShellDebugQaMultiSignFault = 'none' | 'member-left' | 'network' | 'invite-expired';

/** QA 场景执行后要落到的具体页面。 */
export type ShellDebugQaHomeTodoTarget =
  | { kind: 'list' }
  | { kind: 'detail'; todoId: string }
  /** 打开详情并走「签名」校验链，落到拦截层或矿工费页。 */
  | { kind: 'sign'; todoId: string }
  | { kind: 'multi-sign-wait'; todoId: string }
  | { kind: 'multi-sign-signing'; todoId: string }
  | { kind: 'invite' };

type ShellDebugQaHomeTodoState = {
  /** 下次通过/驳回验证通过后的接口结果；`null` 走业务默认逻辑。 */
  verifyOutcome: HomeTodoApprovalActionResult | null;
  multiSignFault: ShellDebugQaMultiSignFault;
  /** QA 面板收起后由首页消费的落点。 */
  pendingTarget: ShellDebugQaHomeTodoTarget | null;
  /** 首页收起旧浮层后交给邀请宿主打开。 */
  pendingInviteOpen: boolean;
  setVerifyOutcome: (outcome: HomeTodoApprovalActionResult | null) => void;
  setMultiSignFault: (fault: ShellDebugQaMultiSignFault) => void;
  setPendingTarget: (target: ShellDebugQaHomeTodoTarget | null) => void;
  setPendingInviteOpen: (open: boolean) => void;
  clear: () => void;
};

export const useShellDebugQaHomeTodoStore = create<ShellDebugQaHomeTodoState>((set) => ({
  verifyOutcome: null,
  multiSignFault: 'none',
  pendingTarget: null,
  pendingInviteOpen: false,
  setVerifyOutcome: (verifyOutcome) => set({ verifyOutcome }),
  setMultiSignFault: (multiSignFault) => set({ multiSignFault }),
  setPendingTarget: (pendingTarget) => set({ pendingTarget }),
  setPendingInviteOpen: (pendingInviteOpen) => set({ pendingInviteOpen }),
  clear: () =>
    set({
      verifyOutcome: null,
      multiSignFault: 'none',
      pendingTarget: null,
      pendingInviteOpen: false,
    }),
}));
