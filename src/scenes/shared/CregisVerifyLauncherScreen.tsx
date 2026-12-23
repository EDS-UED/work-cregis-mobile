import { useNavigation, type NavigationProp, type ParamListBase } from '@react-navigation/native';
import { useEffect } from 'react';

import { useCregisVerifyOverlay } from '@/scenes/shared/cregisVerifyOverlayContext';

type VerifyLauncherNavigation = NavigationProp<ParamListBase> & {
  push: (name: string) => void;
};

/**
 * 栈底占位（无 UI）· 对齐 Showcase `PageNavigationDemo` / `LauncherScreen`：
 * `transitionEnd` 后 push Verify（motion-page 自下入场）· pop 回本路由后关浮层。
 */
export function CregisVerifyLauncherScreen() {
  const navigation = useNavigation<VerifyLauncherNavigation>();
  const { exitOverlay } = useCregisVerifyOverlay();

  useEffect(() => {
    let pushed = false;
    const pushVerify = () => {
      if (pushed) {
        return;
      }
      pushed = true;
      navigation.push('Verify');
    };

    const offFocus = navigation.addListener('focus', () => {
      const routes = navigation.getState().routes;
      if (routes.length === 1 && routes[0]?.name === 'Launcher' && pushed) {
        exitOverlay();
      }
    });

    const offEnd = navigation.addListener('transitionEnd' as never, ((event: {
      data?: { closing?: boolean };
    }) => {
      if (event.data?.closing) {
        return;
      }
      pushVerify();
    }) as never);

    const frame = requestAnimationFrame(pushVerify);

    return () => {
      cancelAnimationFrame(frame);
      offFocus();
      offEnd();
    };
  }, [exitOverlay, navigation]);

  return null;
}