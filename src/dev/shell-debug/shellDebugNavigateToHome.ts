import { shellDebugNavigationRef } from '@/dev/shell-debug/shellDebugNavigation';

/** QA · 回到首页主屏并套用场景态。 */
export function shellDebugNavigateToHomeMain() {
  const go = () => {
    if (!shellDebugNavigationRef.isReady()) {
      return false;
    }
    shellDebugNavigationRef.navigate('Home', { screen: 'HomeMain', pop: true });
    return true;
  };
  if (go()) {
    return;
  }
  requestAnimationFrame(() => {
    go();
  });
}
