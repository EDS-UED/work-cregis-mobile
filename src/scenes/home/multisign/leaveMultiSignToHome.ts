import type { StackNavigationProp } from '@react-navigation/stack';

import type { HomeStackParamList } from '@/navigation/types';

/** 多签流程结束回到首页待办。 */
export function leaveMultiSignToHome(
  navigation: StackNavigationProp<HomeStackParamList>,
) {
  if (navigation.canGoBack()) {
    navigation.popToTop();
    return;
  }
  navigation.navigate('HomeMain');
}
