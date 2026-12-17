import { ShellDebugDevPanel } from '@/dev/shell-debug/panels/ShellDebugDevPanel';
import { ShellDebugModelPanel } from '@/dev/shell-debug/panels/ShellDebugModelPanel';
import { ShellDebugQaPanel } from '@/dev/shell-debug/panels/ShellDebugQaPanel';

/** 壳层工具 Sheet 宿主（Clean 为即时动作，无面板）。 */
export function ShellDebugToolPanels() {
  return (
    <>
      <ShellDebugModelPanel />
      <ShellDebugDevPanel />
      <ShellDebugQaPanel />
    </>
  );
}