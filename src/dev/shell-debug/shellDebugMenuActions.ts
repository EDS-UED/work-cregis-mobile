import { promptShellDebugClean } from '@/dev/shell-debug/shellDebugClearData';
import type { ShellDebugMenuToolId } from '@/dev/shell-debug/shellDebugTypes';
import { useShellDebugDevInspectStore } from '@/dev/shell-debug/useShellDebugDevInspectStore';
import { useShellDebugToolStore } from '@/dev/shell-debug/useShellDebugToolStore';

/** `EgMenu` / 原生 Menu 选中一项 · 动作菜单（无勾选态）。 */
export function applyShellDebugMenuTool(toolId: ShellDebugMenuToolId) {
  switch (toolId) {
    case 'clean':
      useShellDebugDevInspectStore.getState().exitInspect();
      promptShellDebugClean();
      return;
    case 'model':
      useShellDebugDevInspectStore.getState().exitInspect();
      useShellDebugToolStore.getState().openPanel('model');
      return;
    case 'dev':
      useShellDebugDevInspectStore.getState().openDevPanel();
      return;
    case 'qa':
      useShellDebugDevInspectStore.getState().exitInspect();
      useShellDebugToolStore.getState().openPanel('qa');
      return;
    default: {
      const _exhaustive: never = toolId;
      return _exhaustive;
    }
  }
}