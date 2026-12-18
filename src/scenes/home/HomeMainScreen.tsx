import { useLayoutEffect } from 'react';
import { useIsFocused } from '@react-navigation/native';

import { shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';
import { shouldUseEgEdsAnimaNativePage } from '@/eds/page-motion';
import { egNavBarNativeStackClearHeaderItems } from '@/navigation/screenOptions/egNavBarNativeStackClearHeaderItems';
import { HomePageShotHost } from '@/scenes/home/HomePageShotHost';
import { CompareHomeLayoutCurrentScene } from '@/scenes/compare/home-layout-current/CompareHomeLayoutCurrentScene';
import { HomeScene } from '@/scenes/home/HomeScene';
import { useHomeMainSceneVariant } from '@/scenes/home/HomeMainSceneVariant';
import { useHomeMainScreenOptions } from '@/scenes/home/useHomeMainScreenOptions';
import { useHomeStackNavigation } from '@/scenes/home/useHomeStackNavigation';

/** HomeMain · page-shot 宿主须包住屏内树；栈选项在宿主内结算（便于 header 与 trigger 同上下文）。 */
export function HomeMainScreen() {
  const navigation = useHomeStackNavigation();
  const screenOptions = useHomeMainScreenOptions();
  const isFocused = useIsFocused();
  const homeMainVariant = useHomeMainSceneVariant();
  const HomeMainScene =
    homeMainVariant === 'layoutCurrent' ? CompareHomeLayoutCurrentScene : HomeScene;

  useLayoutEffect(() => {
    if (!shouldUseEgEdsAnimaNativePage()) {
      if (isFocused) {
        navigation.setOptions(screenOptions);
      }
      return;
    }
    if (isFocused) {
      navigation.setOptions(screenOptions);
      return;
    }
    /** 离焦后立即卸系统栏项，避免推入团队中心等子页时首帧仍命中首页扫码。 */
    if (shouldUseEgNavBarNativeStack()) {
      navigation.setOptions(egNavBarNativeStackClearHeaderItems({ clearLeft: true }));
    }
  }, [isFocused, navigation, screenOptions]);

  return (
    <HomePageShotHost>
      <HomeMainScene />
    </HomePageShotHost>
  );
}
