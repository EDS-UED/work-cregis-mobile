import { create } from 'zustand';

/** 根浮层反馈 · DS `EgToast`（文案）/ `EgStatusCard`（操作成功 + 勾选动效）。 */
export type CregisOverlayFeedbackVariant = 'toast' | 'status-card';

type CregisOverlayFeedbackState = {
  variant: CregisOverlayFeedbackVariant | null;
  message: string | null;
  showToast: (message: string) => void;
  showStatusCard: (message: string) => void;
  hide: () => void;
};

export const useCregisToastStore = create<CregisOverlayFeedbackState>((set) => ({
  variant: null,
  message: null,
  showToast: (message) => set({ variant: 'toast', message }),
  showStatusCard: (message) => set({ variant: 'status-card', message }),
  hide: () => set({ variant: null, message: null }),
}));

/** 顶浮文案吐司（`CregisAppToast` · `EgToast` overlay）。 */
export function showCregisToast(message: string) {
  useCregisToastStore.getState().showToast(message);
}

/** 操作成功 · `EgStatusCard` 全屏 44% 锚点浮层（Showcase `status-card-demo`）。 */
export function showCregisStatusCard(message: string) {
  useCregisToastStore.getState().showStatusCard(message);
}