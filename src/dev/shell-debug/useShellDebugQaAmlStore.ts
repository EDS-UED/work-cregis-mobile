import { create } from 'zustand';

type ShellDebugQaAmlState = {
  /** QA「空數據」· AML 列表走空状态。 */
  empty: boolean;
  setEmpty: (empty: boolean) => void;
  clear: () => void;
};

export const useShellDebugQaAmlStore = create<ShellDebugQaAmlState>((set) => ({
  empty: false,
  setEmpty: (empty) => set({ empty }),
  clear: () => set({ empty: false }),
}));
