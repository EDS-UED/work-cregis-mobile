import { useLayoutEffect, useRef } from 'react';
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

/**
 * 栏选项随聚焦结算。单独挂载，避免 `useIsFocused` 把整棵 HomeScene
 *（含常驻 EgSheets）在 Tab 切回时重渲染，打断内容波浪。
 */
function HomeMainHeaderOptions() {
  const navigation = useHomeStackNavigation();
  const screenOptions = useHomeMainScreenOptions();
  const isFocused = useIsFocused();
  const appliedOptionsRef = useRef<typeof screenOptions | null>(null);
  const headerClearedRef = useRef(false);

  useLayoutEffect(() => {
    if (!shouldUseEgEdsAnimaNativePage()) {
      if (isFocused) {
        navigation.setOptions(screenOptions);
      }
      return;
    }
    if (isFocused) {
      /**
       * Tab 切回时栏项仍在，再 `setOptions` 会卸掉系统玻璃钮再挂上，
       * 主线程卡一帧，内容波浪跟着停顿。仅首次、选项变化、或从子页返回时写入。
       */
      if (headerClearedRef.current || appliedOptionsRef.current !== screenOptions) {
        navigation.setOptions(screenOptions);
        appliedOptionsRef.current = screenOptions;
        headerClearedRef.current = false;
      }
      return;
    }
    /**
     * 仅栈内推页时卸系统栏项，避免转场首帧仍命中首页扫码。
     * Tab 失焦时本屏仍是栈顶，卸栏会在切回时重建玻璃钮，打断内容波浪。
     */
    const stackState = navigation.getState();
    const stackTop = stackState.routes[stackState.index];
    if (stackTop?.name !== 'HomeMain' && shouldUseEgNavBarNativeStack()) {
      navigation.setOptions(
        egNavBarNativeStackClearHeaderItems({ clearLeft: true }) as Parameters<
          typeof navigation.setOptions
        >[0],
      );
      headerClearedRef.current = true;
    }
  }, [isFocused, navigation, screenOptions]);

  return null;
}

/** HomeMain · page-shot 宿主须包住屏内树；栈选项在宿主内结算（便于 header 与 trigger 同上下文）。 */
export function HomeMainScreen() {
  const homeMainVariant = useHomeMainSceneVariant();
  const HomeMainScene =
    homeMainVariant === 'layoutCurrent' ? CompareHomeLayoutCurrentScene : HomeScene;

  return (
    <HomePageShotHost>
      {/* iOS 26+ scroll edge：ScrollView 须为屏内首子视图，栏选项宿主放后面。 */}
      <HomeMainScene />
      <HomeMainHeaderOptions />
    </HomePageShotHost>
  );
}
