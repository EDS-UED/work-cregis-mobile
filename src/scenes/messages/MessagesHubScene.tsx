import { useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';

import { EgDataList } from '@/eds/data-list';
import { shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';
import type { HomeStackParamList } from '@/navigation/types';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { MessagesHubListRow } from '@/scenes/messages/MessagesHubListRow';
import {
  MessagesNavClearButton,
  messagesNavClearAction,
} from '@/scenes/messages/MessagesNavClearButton';
import {
  MESSAGE_HUB_CATEGORY_ORDER,
  formatCategoryHubSubtitleSegments,
  formatCategoryHubTimeLabel,
  getLeadingMessageForCategory,
  messageCategoryLabelKey,
} from '@/scenes/messages/messagesCategoryPreview';
import {
  MESSAGE_MOCK_ITEMS,
  messageCategoryUnreadCounts,
  type MessageCategory,
} from '@/scenes/messages/messagesMock';
import { MessagesCategoryPage } from '@/scenes/messages/MessagesCategoryScene';
import { CregisSplitPage, useCregisSplitPage } from '@/scenes/shared/CregisSplitPage';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { messagesDataListRowGap } from '@/scenes/messages/messagesDataListLayout';
import { useHomeStore } from '@/store';
import { edsSceneContentInset } from '@/utils/edsTheme';

type MessagesHubNav = StackNavigationProp<HomeStackParamList, 'Messages'>;

/** 通知前置页 · 五类入口；内页见 `MessagesCategoryScene`。 */
export function MessagesHubScene() {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<MessagesHubNav>();
  const { spacing } = useEdsTheme();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const sceneInset = edsSceneContentInset(spacing);
  const notificationsMarkedRead = useHomeStore((state) => state.notificationsMarkedRead);
  const markAllNotificationsRead = useHomeStore((state) => state.markAllNotificationsRead);

  const unreadByCategory = useMemo(
    () =>
      notificationsMarkedRead
        ? {
            transaction: 0,
            teamActivity: 0,
            collaboration: 0,
            announcement: 0,
            amlAlert: 0,
          }
        : messageCategoryUnreadCounts(MESSAGE_MOCK_ITEMS),
    [notificationsMarkedRead],
  );

  const rows = useMemo(
    () =>
      MESSAGE_HUB_CATEGORY_ORDER.map((category) => {
        const lead = getLeadingMessageForCategory(category);
        const unreadCount = unreadByCategory[category];
        return {
          category,
          title: t(messageCategoryLabelKey[category]),
          subtitle: formatCategoryHubSubtitleSegments(category, lead, t, i18n.language),
          timeLabel: formatCategoryHubTimeLabel(lead),
          unreadCount,
        };
      }),
    [i18n.language, t, unreadByCategory],
  );

  const split = useCregisSplitPage<MessageCategory>(MESSAGE_HUB_CATEGORY_ORDER[0]);

  const openCategory = (category: MessageCategory) => {
    split.open(category, () => navigation.navigate('MessagesCategory', { category }));
  };

  return (
    <CregisSplitPage
      state={split}
      auxiliary={
        <SceneScaffold
          title={t('messages.title')}
          showNavBack
          shortPageScrollLayout
          overlayNavTrailing={
            nativeNavBar ? undefined : (
              <MessagesNavClearButton onPress={markAllNotificationsRead} />
            )
          }
          navRight={messagesNavClearAction(t, markAllNotificationsRead)}
        >
          <EgDataList sceneContentInset={sceneInset} rowGap={messagesDataListRowGap(spacing)}>
            {rows.map((row) => (
              <MessagesHubListRow
                key={row.category}
                category={row.category}
                title={row.title}
                subtitle={row.subtitle}
                timeLabel={row.timeLabel}
                unreadCount={row.unreadCount}
                onPress={() => openCategory(row.category)}
              />
            ))}
          </EgDataList>
        </SceneScaffold>
      }
      renderPrimary={(category) => <MessagesCategoryPage key={category} category={category} />}
    />
  );
}