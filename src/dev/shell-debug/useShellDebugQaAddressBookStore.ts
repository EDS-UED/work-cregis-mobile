import { create } from 'zustand';

type ShellDebugQaAddressBookState = {
  /** QA「空畫面」· 每次触发递增，白名单与黑名单清空为 0 条。 */
  emptyTick: number;
  showEmpty: () => void;
  clear: () => void;
};

export const useShellDebugQaAddressBookStore = create<ShellDebugQaAddressBookState>((set) => ({
  emptyTick: 0,
  showEmpty: () => set((state) => ({ emptyTick: state.emptyTick + 1 })),
  clear: () => set({ emptyTick: 0 }),
}));
