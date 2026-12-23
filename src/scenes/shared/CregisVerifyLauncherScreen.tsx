import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';

import { useCregisVerifyOverlay } from '@/scenes/shared/cregisVerifyOverlayContext';

/**
 * 栈底占位（无 UI）· 对齐 Showcase `PageNavigationDemo` / `LauncherScreen`：
 * `transitionEnd` 后 push Verify（motion-page 自下入场）· pop 回本路由后关浮层。
 */
export function CregisVerifyLauncherScreen() {
  const navigation = useNavigation();
  const { exitOverlay } = useCregisVerifyOverlay();

  useEffect(() => {
    let pushed = false;
    const pushVerify = () => {
      if (pushed) {
        return;
      }
      pushed = true;
      navigation.push('Verify' as never);
    };

    const offFocus = navigation.addListener('focus', () => {
      const routes = navigation.getState().routes;
      if (routes.length === 1 && routes[0]?.name === 'Launcher' && pushed) {
        exitOverlay();
      }
    });

    const offEnd = navigation.addListener('transitionEnd', (event) => {
      if (event.data.closing) {
        return;
      }
      pushVerify();
    });

    const frame = requestAnimationFrame(pushVerify);

    return () => {
      cancelAnimationFrame(frame);
      offFocus();
      offEnd();
    };
  }, [exitOverlay, navigation]);

  return null;
}