import { createCregisPageStackNavigator } from '@/navigation/createCregisPageStackNavigator';

import type { ComponentType } from 'react';
import { NotificationDiffCategoryScene } from '@/scenes/notification-diff/NotificationDiffCategoryScene';
import { NotificationDiffHubScene } from '@/scenes/notification-diff/NotificationDiffHubScene';
import { useNotificationDiffCategoryScreenOptions } from '@/scenes/notification-diff/useNotificationDiffCategoryScreenOptions';
import { useNotificationDiffHubScreenOptions } from '@/scenes/notification-diff/useNotificationDiffHubScreenOptions';
import { useNotificationDiffAnnouncementScreenOptions } from '@/scenes/notification-diff/useNotificationDiffAnnouncementScreenOptions';
import { CompareHomeLayout39Screen } from '@/scenes/compare/home-layout-39b93a5/CompareHomeLayout39Screen';
import { useCompareHomeLayout39ScreenOptions } from '@/scenes/compare/home-layout-39b93a5/useCompareHomeLayout39ScreenOptions';
import { TransactionRecordsScene } from '@/scenes/transaction-records/TransactionRecordsScene';
import {
  edsPageRootScreenOptions,
  edsPageStackNavigatorExtraProps,
} from '@/navigation/screenOptions/edsPageStackNavigatorConfig';
import { cregisTabContentWaveScreenOptions } from '@/navigation/screenOptions/cregisTabContentWaveScreenOptions';
import { useCregisStackScreenOptions } from '@/navigation/screenOptions/useCregisStackScreenOptions';
import type { TransactionRecordsStackParamList } from '@/navigation/types';

const Stack = createCregisPageStackNavigator<TransactionRecordsStackParamList>();

let notificationDiffAnnouncementScreen: ComponentType<object> | null = null;

function NotificationDiffAnnouncementRoute(props: object) {
  if (!notificationDiffAnnouncementScreen) {
    notificationDiffAnnouncementScreen = require('@/scenes/notification-diff/NotificationDiffAnnouncementScene')
      .NotificationDiffAnnouncementScene as ComponentType<object>;
  }
  const Screen = notificationDiffAnnouncementScreen;
  return <Screen {...props} />;
}

export function TransactionRecordsStackNavigator() {
  const screenOptions = useCregisStackScreenOptions();
  const notificationDiffHubOptions = useNotificationDiffHubScreenOptions();
  const notificationDiffCategoryOptions = useNotificationDiffCategoryScreenOptions();
  const notificationDiffAnnouncementOptions = useNotificationDiffAnnouncementScreenOptions();
  const compareHomeLayout39Options = useCompareHomeLayout39ScreenOptions();

  return (
    <Stack.Navigator
      {...edsPageStackNavigatorExtraProps()}
      screenOptions={screenOptions}
    >
      <Stack.Screen
        name="TransactionRecordsMain"
        component={TransactionRecordsScene}
        options={{ ...edsPageRootScreenOptions, ...cregisTabContentWaveScreenOptions }}
      />
      <Stack.Screen
        name="CompareHomeLayout39"
        component={CompareHomeLayout39Screen}
        options={(props) => ({
          ...screenOptions(props),
          ...compareHomeLayout39Options(props),
        })}
      />
      <Stack.Screen
        name="NotificationDiffHub"
        component={NotificationDiffHubScene}
        options={(props) => ({
          ...screenOptions(props),
          ...notificationDiffHubOptions(props),
        })}
      />
      <Stack.Screen
        name="NotificationDiffCategory"
        component={NotificationDiffCategoryScene}
        options={(props) => ({
          ...screenOptions(props),
          ...notificationDiffCategoryOptions(props),
        })}
      />
      <Stack.Screen
        name="NotificationDiffAnnouncement"
        component={NotificationDiffAnnouncementRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...notificationDiffAnnouncementOptions(props),
        })}
      />
    </Stack.Navigator>
  );
}