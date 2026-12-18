import { create } from 'zustand';

import type { HomeTodoApprovalActionResult } from '@/scenes/home/homeTodoApproval';

type ShellDebugQaHomeTodoState = {
  /** 下次通过/驳回验证通过后的接口结果；`null` 走业务默认逻辑。 */
  verifyOutcome: HomeTodoApprovalActionResult | null;
  setVerifyOutcome: (outcome: HomeTodoApprovalActionResult | null) => void;
  clear: () => void;
};

export const useShellDebugQaHomeTodoStore = create<ShellDebugQaHomeTodoState>((set) => ({
  verifyOutcome: null,
  setVerifyOutcome: (verifyOutcome) => set({ verifyOutcome }),
  clear: () => set({ verifyOutcome: null }),
}));