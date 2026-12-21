import type { ComponentType } from 'react';

import { createCregisPageStackNavigator } from '@/navigation/createCregisPageStackNavigator';
import { MessagesCategoryScene } from '@/scenes/messages/MessagesCategoryScene';
import { useAnnouncementDetailScreenOptions } from '@/scenes/messages/useAnnouncementDetailScreenOptions';
import { useMessagesCategoryScreenOptions } from '@/scenes/messages/useMessagesCategoryScreenOptions';
import { useMessagesScreenOptions } from '@/scenes/messages/useMessagesScreenOptions';

import { WalletMainScreen } from '@/scenes/assets/WalletMainScreen';
import {
  edsPageStackNavigatorExtraProps,
} from '@/navigation/screenOptions/edsPageStackNavigatorConfig';
import { cregisTabRootScreenOptions } from '@/navigation/screenOptions/cregisTabContentWaveScreenOptions';
import { useCregisStackScreenOptions } from '@/navigation/screenOptions/useCregisStackScreenOptions';
import type { AssetsStackParamList } from '@/navigation/types';

const Stack = createCregisPageStackNavigator<AssetsStackParamList>();

let messagesHubScreen: ComponentType<object> | null = null;
let announcementDetailScreen: ComponentType<object> | null = null;

function MessagesHubRoute(props: object) {
  if (!messagesHubScreen) {
    messagesHubScreen = require('@/scenes/messages/MessagesScene')
      .MessagesScene as ComponentType<object>;
  }
  const Screen = messagesHubScreen;
  return <Screen {...props} />;
}

function AnnouncementDetailRoute(props: object) {
  if (!announcementDetailScreen) {
    announcementDetailScreen = require('@/scenes/messages/AnnouncementDetailScene')
      .AnnouncementDetailScene as ComponentType<object>;
  }
  const Screen = announcementDetailScreen;
  return <Screen {...props} />;
}

export function AssetsStackNavigator() {
  const screenOptions = useCregisStackScreenOptions();
  const messagesOptions = useMessagesScreenOptions();
  const messagesCategoryOptions = useMessagesCategoryScreenOptions();
  const announcementDetailOptions = useAnnouncementDetailScreenOptions();

  return (
    <Stack.Navigator
      {...edsPageStackNavigatorExtraProps()}
      screenOptions={screenOptions}
    >
      <Stack.Screen
        name="AssetsMain"
        component={WalletMainScreen}
        options={cregisTabRootScreenOptions}
      />
      <Stack.Screen
        name="Messages"
        component={MessagesHubRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...messagesOptions(props),
        })}
      />
      <Stack.Screen
        name="MessagesCategory"
        component={MessagesCategoryScene}
        options={(props) => ({
          ...screenOptions(props),
          ...messagesCategoryOptions(props),
        })}
      />
      <Stack.Screen
        name="MessagesAnnouncement"
        component={AnnouncementDetailRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...announcementDetailOptions(props),
        })}
      />
    </Stack.Navigator>
  );
}