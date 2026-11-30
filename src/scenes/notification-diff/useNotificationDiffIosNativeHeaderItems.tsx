import { useMemo } from 'react';
import type {
  NativeStackHeaderItem,
  NativeStackNavigationOptions,
} from '@react-navigation/native-stack';
import {
  egNavBarNativeStackHeaderGlassItem,
  shouldUseEgNavBarNativeStack,
} from '@/eds/nav-bar';

import { NotificationDiffNavClearButton } from '@/scenes/notification-diff/NotificationDiffNavClearButton';
import { useHomeStore } from '@/store';

export function useNotificationDiffIosNativeHeaderItems(): Pick<
  NativeStackNavigationOptions,
  'unstable_headerRightItems'
> {
  const markAllNotificationDiffRead = useHomeStore((state) => state.markAllNotificationDiffRead);

  return useMemo(() => {
    if (!shouldUseEgNavBarNativeStack()) {
      return {};
    }

    return {
      unstable_headerRightItems: (): NativeStackHeaderItem[] => [
        egNavBarNativeStackHeaderGlassItem(
          <NotificationDiffNavClearButton onPress={markAllNotificationDiffRead} />,
        ),
      ],
    };
  }, [markAllNotificationDiffRead]);
}