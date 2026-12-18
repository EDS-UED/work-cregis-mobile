import { isShellDebugEnabled } from '@/dev/shell-debug/shellDebugEnabled';
import { useShellDebugQaHomeTodoStore } from '@/dev/shell-debug/useShellDebugQaHomeTodoStore';
import type { HomeTodoItem } from '@/store';

export type HomeTodoApprovalAction = 'approve' | 'reject';

export type HomeTodoApprovalActionResult = 'success' | 'already-processed';

export function resolveHomeTodoApprovalActionResult(
  item: HomeTodoItem | null,
  items: HomeTodoItem[],
): HomeTodoApprovalActionResult {
  if (isShellDebugEnabled()) {
    const outcome = useShellDebugQaHomeTodoStore.getState().verifyOutcome;
    if (outcome) {
      return outcome;
    }
  }
  if (!item) {
    return 'already-processed';
  }
  const fresh = items.find((entry) => entry.id === item.id);
  if (!fresh || fresh.approvalStatus === 'processed') {
    return 'already-processed';
  }
  return 'success';
}