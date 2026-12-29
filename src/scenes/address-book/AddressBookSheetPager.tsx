import { useEffect, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { resolveMotionSpring } from '@/eds/animations';

/** Sheet 内子页左右滑入，动效走 page-push。高度跟当前页，避免把 Sheet 撑满。 */
export function AddressBookSheetPager({
  pageIndex,
  pages,
}: {
  pageIndex: number;
  pages: ReactNode[];
}) {
  const [width, setWidth] = useState(0);
  const [heights, setHeights] = useState<number[]>([]);
  const reduceMotion = useReducedMotion();
  const translateX = useSharedValue(0);
  const spring = resolveMotionSpring('page-push');
  const pageHeight = heights[pageIndex] ?? 0;

  useEffect(() => {
    if (width <= 0) return;
    const target = -pageIndex * width;
    if (reduceMotion) {
      translateX.value = target;
      return;
    }
    translateX.value = withSpring(target, spring);
  }, [pageIndex, reduceMotion, spring, translateX, width]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View
      style={{ overflow: 'hidden', height: pageHeight > 0 ? pageHeight : undefined }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0 ? (
        <Animated.View
          style={[
            {
              flexDirection: 'row',
              alignItems: 'flex-start',
              width: width * pages.length,
            },
            animatedStyle,
          ]}
        >
          {pages.map((page, index) => (
            <View
              key={index}
              style={{ width }}
              onLayout={(event) => {
                const next = event.nativeEvent.layout.height;
                setHeights((current) => {
                  if (current[index] === next) return current;
                  const copy = current.slice();
                  copy[index] = next;
                  return copy;
                });
              }}
            >
              {page}
            </View>
          ))}
        </Animated.View>
      ) : (
        pages[pageIndex]
      )}
    </View>
  );
}
