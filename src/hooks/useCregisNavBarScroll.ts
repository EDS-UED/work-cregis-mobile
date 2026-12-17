import { useCallback, useEffect, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';

import { useEgNavBarScroll } from '@/eds/nav-bar';

type ScrollEventLike = { nativeEvent: { contentOffset: { y: number } } };
type UseEgNavBarScrollOptions = Parameters<typeof useEgNavBarScroll>[0];

/**
 * `useEgNavBarScroll` + Tab 再入同步：DS 在 `focus` 时把栏状态重置为顶部，
 * 但 Tab 切换会保留 ScrollView 偏移 — 重置后按最后偏移补发一次，栏背景无需再滚动才生效。
 */
export function useCregisNavBarScroll(options?: UseEgNavBarScrollOptions) {
  const navBarScroll = useEgNavBarScroll(options);
  const { onScroll } = navBarScroll;
  const navigation = useNavigation();
  const lastOffsetY = useRef<number | null>(null);

  const handleScroll = useCallback(
    (event: ScrollEventLike) => {
      lastOffsetY.current = event.nativeEvent.contentOffset.y;
      onScroll(event);
    },
    [onScroll],
  );

  /** 须在 DS 的 focus 监听之后同步执行（同一事件、同一帧）— 延后到下一帧会先画出一帧透明栏。 */
  useEffect(() => {
    return navigation.addListener('focus', () => {
      const y = lastOffsetY.current;
      if (y == null) return;
      onScroll({ nativeEvent: { contentOffset: { y } } });
    });
  }, [navigation, onScroll]);

  return { ...navBarScroll, onScroll: handleScroll };
}
