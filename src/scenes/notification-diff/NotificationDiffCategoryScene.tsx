import { useMemo } from 'react';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgDataList, egDataListRowGap } from '@/eds/data-list';
import { shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';
import type { TransactionRecordsStackParamList } from '@/navigation/types';
import { HomeTodoEmptyState } from '@/scenes/home/HomeTodoEmptyState';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { MessagesListRow } from '@/scenes/notification-diff/MessagesListRow';
import {
  NotificationDiffNavClearButton,
  notificationDiffNavClearAction,
} from '@/scenes/notification-diff/NotificationDiffNavClearButton';
import { MessagesListSectionHeader } from '@/scenes/notification-diff/MessagesListSectionHeader';
import { resolveNotificationCopy } from '@/scenes/notification-diff/notificationExamples';
import { messageCategoryLabelKey } from '@/scenes/notification-diff/messagesCategoryPreview';
import { resolveMessagesSectionLabel } from '@/scenes/messages/messagesSectionLabel';
import {
  MESSAGE_MOCK_ITEMS,
  groupMessageItemsByDateSection,
  type MessageCategory,
} from '@/scenes/notification-diff/messagesMock';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { useIsCregisSplitPrimaryPane } from '@/scenes/shared/CregisSplitPage';
import { useHomeStore } from '@/store';
import { edsPx, edsSceneContentInset } from '@/utils/edsTheme';

type NotificationDiffCategorySceneProps = {
  route: RouteProp<TransactionRecordsStackParamList, 'NotificationDiffCategory'>;
};

type NotificationDiffCategoryNav = StackNavigationProp<
  TransactionRecordsStackParamList,
  'NotificationDiffCategory'
>;

/** 通知模板差异 · 分类内页 · Stack 路由入口。 */
export function NotificationDiffCategoryScene({ route }: NotificationDiffCategorySceneProps) {
  return <NotificationDiffCategoryPage category={route.params.category} />;
}

/** 通知模板差异 · 分类内页（Stack 页 / 并排主视图共用）。 */
export function NotificationDiffCategoryPage({ category }: { category: MessageCategory }) {
  const navigation = useNavigation<NotificationDiffCategoryNav>();
  const { t, i18n } = useTranslation();
  const { spacing } = useEdsTheme();
  const sceneInset = edsSceneContentInset(spacing);
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const splitPrimary = useIsCregisSplitPrimaryPane();
  const notificationDiffMarkedRead = useHomeStore((state) => state.notificationDiffMarkedRead);
  const markAllNotificationDiffRead = useHomeStore((state) => state.markAllNotificationDiffRead);
  const sectionGroupGap = edsPx(spacing['spacing-7']);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        section: { gap: edsPx(spacing['spacing-1-5']) },
      }),
    [spacing],
  );

  const sectionBuckets = useMemo(
    () => groupMessageItemsByDateSection(MESSAGE_MOCK_ITEMS, category),
    [category],
  );

  const hasListRows = useMemo(
    () => sectionBuckets.some((rows) => rows.length > 0),
    [sectionBuckets],
  );

  return (
    <SceneScaffold
      title={t(messageCategoryLabelKey[category])}
      showNavBack
      overlayNavTrailing={
        splitPrimary || nativeNavBar ? undefined : (
          <NotificationDiffNavClearButton onPress={markAllNotificationDiffRead} />
        )
      }
      navRight={
        splitPrimary ? undefined : notificationDiffNavClearAction(t, markAllNotificationDiffRead)
      }
    >
      <EgDataList sceneContentInset={sceneInset} rowGap={sectionGroupGap}>
        {!hasListRows ? (
          <HomeTodoEmptyState />
        ) : (
          sectionBuckets.map((rows, sectionDayOffset) => {
            if (rows.length === 0) return null;
            const sectionLabel = resolveMessagesSectionLabel(
              sectionDayOffset,
              t,
              i18n.language,
            );
            return (
              <View key={`section-${sectionDayOffset}`} style={styles.section}>
                <MessagesListSectionHeader label={sectionLabel} />
                <EgDataList sceneContentInset={0} rowGap={egDataListRowGap()}>
                  {rows.map((item) => {
                    const copy = item.notice
                      ? resolveNotificationCopy(item.notice.copy, i18n.language)
                      : {
                          title: item.titleKey ? t(item.titleKey) : '',
                          body: item.subtitleKey ? t(item.subtitleKey) : '',
                        };
                    const announcementId =
                      category === 'announcement' ? item.notice?.templateKey : undefined;
                    const canOpen = item.notice?.canRedirect === true;
                    return (
                      <MessagesListRow
                        key={item.id}
                        title={copy.title}
                        subtitle={announcementId ? '' : copy.body}
                        timeLabel={item.timeHm}
                        unread={notificationDiffMarkedRead ? false : item.unread}
                        showArrow={!announcementId && canOpen}
                        onPress={
                          announcementId
                            ? () =>
                                navigation.navigate('NotificationDiffAnnouncement', {
                                  id: announcementId,
                                })
                            : canOpen
                              ? () => undefined
                              : undefined
                        }
                      />
                    );
                  })}
                </EgDataList>
              </View>
            );
          })
        )}
      </EgDataList>
    </SceneScaffold>
  );
}