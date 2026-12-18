import { create } from 'zustand';

export type ShellDebugQaHomePreviewMode = 'off' | 'empty' | 'page-skeleton' | 'data-skeleton';

type ShellDebugQaHomePreviewState = {
  mode: ShellDebugQaHomePreviewMode;
  setMode: (mode: ShellDebugQaHomePreviewMode) => void;
  clear: () => void;
};

export const useShellDebugQaHomePreviewStore = create<ShellDebugQaHomePreviewState>((set) => ({
  mode: 'off',
  setMode: (mode) => set({ mode }),
  clear: () => set({ mode: 'off' }),
}));