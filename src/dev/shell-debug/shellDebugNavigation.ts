import { cregisNavigationRef } from '@/navigation/cregisNavigationRef';
import { useHomeStore, type HomeTodoFilter } from '@/store';

/** Shell QA / 业务态页 Key — 与 Desktop `ShellPageKey` 同用途。 */
export const shellDebugNavigationRef = cregisNavigationRef;

export const SHELL_DEBUG_HOME_TODO_PAGE_KEYS: Record<HomeTodoFilter, string> = {
  approval: 'HomeMain:approval',
  sign: 'HomeMain:sign',
  errorCallback: 'HomeMain:errorCallback',
};

export const SHELL_DEBUG_HOME_TODO_PAGE_LABEL_KEYS: Record<string, string> = {
  [SHELL_DEBUG_HOME_TODO_PAGE_KEYS.approval]: 'home.filterApproval',
  [SHELL_DEBUG_HOME_TODO_PAGE_KEYS.sign]: 'home.filterSign',
  [SHELL_DEBUG_HOME_TODO_PAGE_KEYS.errorCallback]: 'home.filterErrorCallback',
};

export function readShellDebugRouteName(): string {
  if (!cregisNavigationRef.isReady()) {
    return 'unknown';
  }
  return cregisNavigationRef.getCurrentRoute()?.name ?? 'unknown';
}

/** 首页待办按当前分类细分；多签流程页归入待签名。 */
export function readShellDebugPageKey(): string {
  const routeName = readShellDebugRouteName();
  if (!cregisNavigationRef.isReady()) {
    return routeName;
  }
  const root = cregisNavigationRef.getRootState();
  const tabName = root?.routes[root.index]?.name;
  if (tabName !== 'Home') {
    return routeName;
  }
  if (routeName === 'HomeMain') {
    return SHELL_DEBUG_HOME_TODO_PAGE_KEYS[useHomeStore.getState().todoFilter];
  }
  if (routeName.startsWith('MultiSign')) {
    return SHELL_DEBUG_HOME_TODO_PAGE_KEYS.sign;
  }
  return routeName;
}
