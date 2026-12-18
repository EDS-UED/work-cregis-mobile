import { HomeStackNavigator } from '@/navigation/stacks/HomeStackNavigator';
import { HomeMainSceneVariantProvider } from '@/scenes/home/HomeMainSceneVariant';

/** 首页 Tab · 根屏为冻结 @ 39b93a5 的主页排版。 */
export function HomeTabHomeStackNavigator() {
  return (
    <HomeMainSceneVariantProvider variant="layout39">
      <HomeStackNavigator />
    </HomeMainSceneVariantProvider>
  );
}