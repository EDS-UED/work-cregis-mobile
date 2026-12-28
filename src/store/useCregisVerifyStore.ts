import { create } from 'zustand';

import type { EgVerifyType } from '@/eds/verify';

export type CregisVerifyPresentOptions = {
  type?: EgVerifyType;
  validate?: (value: string) => boolean;
  /** 验证浮层关闭后执行（吐司 / 写 store / 刷新列表等）。 */
  onSuccess: (value: string) => void;
  onCancel?: () => void;
};

type CregisVerifyState = {
  visible: boolean;
  presentationKey: number;
  request: CregisVerifyPresentOptions | null;
  present: (options: CregisVerifyPresentOptions) => void;
  dismiss: () => void;
};

export const useCregisVerifyStore = create<CregisVerifyState>((set) => ({
  visible: false,
  presentationKey: 0,
  request: null,
  present: (options) => {
    requestAnimationFrame(() => {
      set((state) => ({
        visible: true,
        presentationKey: state.presentationKey + 1,
        request: options,
      }));
    });
  },
  dismiss: () => {
    set({ visible: false, request: null });
  },
}));

/** 业务触发安全验证 · 全屏浮层（`CregisVerifyGate` · 盖在 Sheet 之上）。 */
export function presentCregisVerify(options: CregisVerifyPresentOptions) {
  useCregisVerifyStore.getState().present(options);
}