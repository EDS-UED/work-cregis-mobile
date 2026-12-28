import { HomeStackNavigator } from '@/navigation/stacks/HomeStackNavigator';
import { HomeMainSceneVariantProvider } from '@/scenes/home/HomeMainSceneVariant';

/** 交易记录 Tab · 根屏为冻结的「当前版」主页，栈路由与 Home Tab 一致（顶栏 / 子页同栈）。 */
export function TransactionRecordsHomeStackNavigator() {
  return (
    <HomeMainSceneVariantProvider variant="layoutCurrent">
      <HomeStackNavigator />
    </HomeMainSceneVariantProvider>
  );
}