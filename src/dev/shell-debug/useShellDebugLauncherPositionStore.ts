import { create } from 'zustand';

type ShellDebugLauncherPositionState = {
  /** `null` = 使用默认右下角。 */
  x: number | null;
  y: number | null;
  setPosition: (x: number, y: number) => void;
};

export const useShellDebugLauncherPositionStore = create<ShellDebugLauncherPositionState>(
  (set) => ({
    x: null,
    y: null,
    setPosition: (x, y) => set({ x, y }),
  }),
);