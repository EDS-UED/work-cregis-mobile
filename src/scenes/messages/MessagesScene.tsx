import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';
import { HomeTodoFilterBar } from '@/scenes/home/HomeTodoFilterBar';
import { MessagesCategoryListBody } from '@/scenes/messages/MessagesCategoryListBody';
import {
  MessagesNavClearButton,
  messagesNavClearAction,
} from '@/scenes/messages/MessagesNavClearButton';
import {
  MESSAGE_MOCK_ITEMS,
  messageCategoryUnreadCounts,
  type MessageCategory,
} from '@/scenes/messages/wallet/walletMessagesMock';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { useHomeStore } from '@/store';
import { edsPx } from '@/utils/edsTheme';

const MESSAGE_CATEGORY_TAB_ORDER: MessageCategory[] = [
  'transaction',
  'teamActivity',
  'collaboration',
  'announcement',
  'amlAlert',
];

const categoryLabelKey: Record<MessageCategory, `messages.${string}`> = {
  transaction: 'messages.categoryTransaction',
  teamActivity: 'messages.categoryTeamActivity',
  collaboration: 'messages.categoryCollaboration',
  announcement: 'messages.categoryAnnouncement',
  amlAlert: 'messages.categoryAmlAlert',
};

/** 通知中心 · 顶部分段 Tab（`EgTabBlock`）+ 分类列表 · 与首页待办筛选条同源。 */
export function MessagesScene() {
  const { t } = useTranslation();
  const { spacing } = useEdsTheme();
  const [category, setCategory] = useState<MessageCategory>('transaction');
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const notificationsMarkedRead = useHomeStore((state) => state.notificationsMarkedRead);
  const markAllNotificationsRead = useHomeStore((state) => state.markAllNotificationsRead);

  const tabBlockBodyGap = edsPx(spacing['spacing-5']);
  const tabToCalendarGap = edsPx(spacing['spacing-8']);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: { flexGrow: 1 },
        listBleed: {
          paddingTop: tabToCalendarGap - tabBlockBodyGap,
        },
      }),
    [tabBlockBodyGap, tabToCalendarGap],
  );

  const categoryUnreadCounts = useMemo(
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

  const filterOptions = useMemo(
    () =>
      MESSAGE_CATEGORY_TAB_ORDER.map((id) => ({
        id,
        label: t(categoryLabelKey[id]),
        count: categoryUnreadCounts[id],
      })),
    [categoryUnreadCounts, t],
  );

  return (
    <SceneScaffold
      title={t('messages.title')}
      showNavBack
      shortPageScrollLayout
      tabContentWaveBlockCount={1}
      overlayNavTrailing={
        nativeNavBar ? undefined : (
          <MessagesNavClearButton onPress={markAllNotificationsRead} />
        )
      }
      navRight={messagesNavClearAction(t, markAllNotificationsRead)}
    >
      <View style={styles.root}>
        <HomeTodoFilterBar
          options={filterOptions}
          selectedId={category}
          onSelect={setCategory}
          contentKey={category}
          contentSwipeToSwitch
        >
          <MessagesCategoryListBody category={category} listStyle={styles.listBleed} />
        </HomeTodoFilterBar>
      </View>
    </SceneScaffold>
  );
}