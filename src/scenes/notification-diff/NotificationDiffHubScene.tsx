import { useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';

import { EgDataList, egDataListRowGap } from '@/eds/data-list';
import { shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';
import type { TransactionRecordsStackParamList } from '@/navigation/types';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { MessagesHubListRow } from '@/scenes/notification-diff/MessagesHubListRow';
import {
  NotificationDiffNavClearButton,
  notificationDiffNavClearAction,
} from '@/scenes/notification-diff/NotificationDiffNavClearButton';
import {
  MESSAGE_HUB_CATEGORY_ORDER,
  formatCategoryHubSubtitleSegments,
  formatCategoryHubTimeLabel,
  getLeadingMessageForCategory,
  messageCategoryLabelKey,
} from '@/scenes/notification-diff/messagesCategoryPreview';
import {
  MESSAGE_MOCK_ITEMS,
  messageCategoryUnreadCounts,
  type MessageCategory,
} from '@/scenes/notification-diff/messagesMock';
import { NotificationDiffCategoryPage } from '@/scenes/notification-diff/NotificationDiffCategoryScene';
import { CregisSplitPage, useCregisSplitPage } from '@/scenes/shared/CregisSplitPage';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { useHomeStore } from '@/store';
import { edsSceneContentInset } from '@/utils/edsTheme';

type NotificationDiffHubNav = StackNavigationProp<
  TransactionRecordsStackParamList,
  'NotificationDiffHub'
>;

/** 通知模板差异 · 前置 Hub（jojo 数据 · 交易记录 Tab 入口）。 */
export function NotificationDiffHubScene() {
  const { t, i18n } = useTranslation();
  const navigation = useNavigation<NotificationDiffHubNav>();
  const { spacing } = useEdsTheme();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const sceneInset = edsSceneContentInset(spacing);
  const notificationDiffMarkedRead = useHomeStore((state) => state.notificationDiffMarkedRead);
  const markAllNotificationDiffRead = useHomeStore((state) => state.markAllNotificationDiffRead);

  const unreadByCategory = useMemo(
    () =>
      notificationDiffMarkedRead
        ? {
            transaction: 0,
            teamActivity: 0,
            collaboration: 0,
            announcement: 0,
            amlAlert: 0,
          }
        : messageCategoryUnreadCounts(MESSAGE_MOCK_ITEMS),
    [notificationDiffMarkedRead],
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
    split.open(category, () => navigation.navigate('NotificationDiffCategory', { category }));
  };

  return (
    <CregisSplitPage
      state={split}
      auxiliary={
        <SceneScaffold
          title={t('messages.title')}
          showNavBack
          overlayNavTrailing={
            nativeNavBar ? undefined : (
              <NotificationDiffNavClearButton onPress={markAllNotificationDiffRead} />
            )
          }
          navRight={notificationDiffNavClearAction(t, markAllNotificationDiffRead)}
        >
          <EgDataList sceneContentInset={sceneInset} rowGap={egDataListRowGap()}>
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
      renderPrimary={(category) => (
        <NotificationDiffCategoryPage key={category} category={category} />
      )}
    />
  );
}