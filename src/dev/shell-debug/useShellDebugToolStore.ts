import { create } from 'zustand';

import type { ShellDebugPanelToolId } from '@/dev/shell-debug/shellDebugTypes';

type ShellDebugToolState = {
  activePanel: ShellDebugPanelToolId | null;
  openPanel: (id: ShellDebugPanelToolId) => void;
  closePanel: () => void;
};

export const useShellDebugToolStore = create<ShellDebugToolState>((set) => ({
  activePanel: null,
  openPanel: (activePanel) => set({ activePanel }),
  closePanel: () => set({ activePanel: null }),
}));