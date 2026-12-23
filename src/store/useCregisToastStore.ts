import { create } from 'zustand';

type CregisToastState = {
  message: string | null;
  show: (message: string) => void;
  hide: () => void;
};

export const useCregisToastStore = create<CregisToastState>((set) => ({
  message: null,
  show: (message) => set({ message }),
  hide: () => set({ message: null }),
}));

/** 全屏顶浮层吐司（`CregisAppToast` · 对齐 DS `EgToast` overlay）。 */
export function showCregisToast(message: string) {
  useCregisToastStore.getState().show(message);
}