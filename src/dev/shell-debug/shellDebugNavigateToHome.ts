import { shellDebugNavigationRef } from '@/dev/shell-debug/shellDebugNavigation';

/** QA 通用态 · 回到首页主屏演示。 */
export function shellDebugNavigateToHomeMain() {
  if (!shellDebugNavigationRef.isReady()) {
    return;
  }
  shellDebugNavigationRef.navigate('Home', { screen: 'HomeMain' });
}