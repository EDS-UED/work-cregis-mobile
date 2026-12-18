import type { ParamListBase } from '@react-navigation/native';
import { createNavigationContainerRef } from '@react-navigation/native';

/** Shell QA / 业务态页 Key — 与 Desktop `ShellPageKey` 同用途。 */
export const shellDebugNavigationRef = createNavigationContainerRef<ParamListBase>();

export function readShellDebugRouteName(): string {
  if (!shellDebugNavigationRef.isReady()) {
    return 'unknown';
  }
  return shellDebugNavigationRef.getCurrentRoute()?.name ?? 'unknown';
}