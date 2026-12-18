import { create } from 'zustand';

import { useShellDebugToolStore } from '@/dev/shell-debug/useShellDebugToolStore';

type ShellDebugDevInspectState = {
  inspectArmed: boolean;
  openDevPanel: () => void;
  setInspectArmed: (armed: boolean) => void;
};

export const useShellDebugDevInspectStore = create<ShellDebugDevInspectState>((set) => ({
  inspectArmed: false,
  openDevPanel: () => {
    useShellDebugToolStore.getState().openPanel('dev');
  },
  setInspectArmed: (inspectArmed) => set({ inspectArmed }),
}));