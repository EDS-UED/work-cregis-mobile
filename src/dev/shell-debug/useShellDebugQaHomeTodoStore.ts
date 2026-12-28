import { create } from 'zustand';

import type { HomeTodoApprovalActionResult } from '@/scenes/home/homeTodoApproval';

export type ShellDebugQaMultiSignFault = 'none' | 'member-left' | 'network' | 'invite-expired';

type ShellDebugQaHomeTodoState = {
  /** 下次通过/驳回验证通过后的接口结果；`null` 走业务默认逻辑。 */
  verifyOutcome: HomeTodoApprovalActionResult | null;
  multiSignFault: ShellDebugQaMultiSignFault;
  setVerifyOutcome: (outcome: HomeTodoApprovalActionResult | null) => void;
  setMultiSignFault: (fault: ShellDebugQaMultiSignFault) => void;
  clear: () => void;
};

export const useShellDebugQaHomeTodoStore = create<ShellDebugQaHomeTodoState>((set) => ({
  verifyOutcome: null,
  multiSignFault: 'none',
  setVerifyOutcome: (verifyOutcome) => set({ verifyOutcome }),
  setMultiSignFault: (multiSignFault) => set({ multiSignFault }),
  clear: () => set({ verifyOutcome: null, multiSignFault: 'none' }),
}));