import { cregisNavigationRef } from '@/navigation/cregisNavigationRef';

/** Shell QA / 业务态页 Key — 与 Desktop `ShellPageKey` 同用途。 */
export const shellDebugNavigationRef = cregisNavigationRef;

export function readShellDebugRouteName(): string {
  if (!cregisNavigationRef.isReady()) {
    return 'unknown';
  }
  return cregisNavigationRef.getCurrentRoute()?.name ?? 'unknown';
}