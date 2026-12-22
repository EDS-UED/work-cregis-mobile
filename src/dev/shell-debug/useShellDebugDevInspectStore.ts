import { create } from 'zustand';

import { buildRnInspectInfo } from '@/dev/shell-debug/inspect/buildRnInspectInfo';
import {
  pickRnInspectAtPoint,
  rebuildInspectSelection,
} from '@/dev/shell-debug/inspect/inspectRnPick';
import {
  getInspectPickSession,
  setInspectPickSession,
} from '@/dev/shell-debug/inspect/inspectSession';
import type { InspectFrame, RnInspectInfo } from '@/dev/shell-debug/inspect/inspectTypes';
import { useShellDebugToolStore } from '@/dev/shell-debug/useShellDebugToolStore';

type ShellDebugDevInspectState = {
  inspectArmed: boolean;
  previewFrame: InspectFrame | null;
  pinnedInfo: RnInspectInfo | null;
  inspectRoot: unknown;
  setInspectRoot: (inspectRoot: unknown) => void;
  openDevPanel: () => void;
  exitInspect: () => void;
  closeInspectPanel: () => void;
  previewAtPoint: (pageX: number, pageY: number) => Promise<void>;
  pinAtPoint: (pageX: number, pageY: number) => Promise<void>;
  selectHierarchyIndex: (index: number) => Promise<void>;
};

let pickGeneration = 0;

export const useShellDebugDevInspectStore = create<ShellDebugDevInspectState>((set, get) => ({
  inspectArmed: false,
  previewFrame: null,
  pinnedInfo: null,
  inspectRoot: null,
  setInspectRoot: (inspectRoot) => set({ inspectRoot }),
  openDevPanel: () => {
    if (get().inspectArmed) {
      get().exitInspect();
      return;
    }
    useShellDebugToolStore.getState().closePanel();
    setInspectPickSession(null);
    set({
      inspectArmed: true,
      previewFrame: null,
      pinnedInfo: null,
    });
  },
  exitInspect: () => {
    pickGeneration += 1;
    setInspectPickSession(null);
    useShellDebugToolStore.getState().closePanel();
    set({
      inspectArmed: false,
      previewFrame: null,
      pinnedInfo: null,
    });
  },
  closeInspectPanel: () => {
    useShellDebugToolStore.getState().closePanel();
  },
  previewAtPoint: async (pageX, pageY) => {
    const { inspectArmed, inspectRoot } = get();
    if (!inspectArmed || inspectRoot == null) {
      return;
    }
    const generation = ++pickGeneration;
    const picked = await pickRnInspectAtPoint({ inspectRoot, pageX, pageY });
    if (generation !== pickGeneration || !picked) {
      return;
    }
    set({ previewFrame: picked.frame });
  },
  pinAtPoint: async (pageX, pageY) => {
    const { inspectArmed, inspectRoot } = get();
    if (!inspectArmed || inspectRoot == null) {
      return;
    }
    const generation = ++pickGeneration;
    const picked = await pickRnInspectAtPoint({ inspectRoot, pageX, pageY });
    if (generation !== pickGeneration) {
      return;
    }
    if (!picked) {
      return;
    }
    const info = buildRnInspectInfo(picked.session, picked.session.selectedIndex, picked.frame);
    if (!info) {
      return;
    }
    setInspectPickSession(picked.session);
    set({
      previewFrame: picked.frame,
      pinnedInfo: info,
    });
    useShellDebugToolStore.getState().openPanel('dev');
  },
  selectHierarchyIndex: async (index) => {
    const session = getInspectPickSession();
    if (!session) {
      return;
    }
    const rebuilt = await rebuildInspectSelection(session, index, get().pinnedInfo?.frame);
    if (!rebuilt) {
      return;
    }
    const info = buildRnInspectInfo(rebuilt.session, index, rebuilt.frame);
    if (!info) {
      return;
    }
    setInspectPickSession(rebuilt.session);
    set({
      previewFrame: rebuilt.frame,
      pinnedInfo: info,
    });
  },
}));
