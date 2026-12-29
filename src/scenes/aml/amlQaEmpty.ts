import { isShellDebugEnabled } from '@/dev/shell-debug/shellDebugEnabled';
import { useShellDebugQaAmlStore } from '@/dev/shell-debug/useShellDebugQaAmlStore';

/** QA 打开「空數據」时，AML 列表显示空状态。 */
export function useAmlQaEmpty(): boolean {
  const empty = useShellDebugQaAmlStore((state) => state.empty);
  return isShellDebugEnabled() && empty;
}
