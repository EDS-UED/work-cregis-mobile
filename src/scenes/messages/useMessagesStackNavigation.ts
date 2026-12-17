import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';

import type { MessagesStackParamList } from '@/navigation/types';

/** 通知流导航 · Home / Wallet 栈均可 `navigate('Messages' | …)`。 */
export function useMessagesStackNavigation() {
  return useNavigation<StackNavigationProp<MessagesStackParamList>>();
}