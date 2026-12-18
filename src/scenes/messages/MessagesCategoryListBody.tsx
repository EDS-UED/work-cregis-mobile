import { useMemo } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgDataList } from '@/eds/data-list';
import { HomeTodoEmptyState } from '@/scenes/home/HomeTodoEmptyState';
import { MessagesCategoryListRow } from '@/scenes/messages/MessagesCategoryListRow';
import { WalletMessagesListSectionHeader } from '@/scenes/messages/wallet/WalletMessagesListSectionHeader';
import { resolveMessagesSectionLabel } from '@/scenes/messages/messagesSectionLabel';
import {
  MESSAGE_MOCK_ITEMS,
  groupMessageItemsByDateSection,
  type MessageCategory,
} from '@/scenes/messages/wallet/walletMessagesMock';
import { useMessagesStackNavigation } from '@/scenes/messages/useMessagesStackNavigation';
import {
  messagesDataListRowGap,
  messagesDataListSectionGroupGap,
  messagesDataListSectionShellStyle,
} from '@/scenes/messages/wallet/walletMessagesDataListLayout';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { useHomeStore } from '@/store';
import { edsSceneContentInset } from '@/utils/edsTheme';

type MessagesCategoryListBodyProps = {
  category: MessageCategory;
  listStyle?: StyleProp<ViewStyle>;
};

/** 通知 · 单分类列表（日期分组 + 带头像行）。 */
export function MessagesCategoryListBody({ category, listStyle }: MessagesCategoryListBodyProps) {
  const navigation = useMessagesStackNavigation();
  const { t, i18n } = useTranslation();
  const { spacing } = useEdsTheme();
  const sceneInset = edsSceneContentInset(spacing);
  const notificationsMarkedRead = useHomeStore((state) => state.notificationsMarkedRead);
  const sectionGroupGap = messagesDataListSectionGroupGap(spacing);
  const rowGap = messagesDataListRowGap(spacing);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        section: messagesDataListSectionShellStyle(spacing),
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

  const sections = useMemo(() => {
    return sectionBuckets.map((rows, sectionDayOffset) => {
      if (rows.length === 0) return null;
      const sectionLabel = resolveMessagesSectionLabel(sectionDayOffset, t, i18n.language);
      const rowNodes = rows.map((item) => {
        const announcementId =
          category === 'announcement' ? item.notice?.templateKey : undefined;
        const canOpen = item.notice?.canRedirect === true;
        return (
          <MessagesCategoryListRow
            key={item.id}
            item={item}
            category={category}
            unread={notificationsMarkedRead ? false : item.unread}
            showArrow={!announcementId && canOpen}
            onPress={
              announcementId
                ? () =>
                    navigation.navigate('MessagesAnnouncement', {
                      id: announcementId,
                    })
                : canOpen
                  ? () => undefined
                  : undefined
            }
          />
        );
      });
      return (
        <View key={`section-${sectionDayOffset}`} style={styles.section}>
          <WalletMessagesListSectionHeader label={sectionLabel} />
              <EgDataList sceneContentInset={0} rowGap={rowGap}>
            {rowNodes}
          </EgDataList>
        </View>
      );
    });
  }, [category, i18n.language, navigation, notificationsMarkedRead, sectionBuckets, styles.section, t]);

  return (
    <EgDataList
      {...(listStyle != null ? { style: listStyle as ViewStyle } : {})}
      sceneContentInset={sceneInset}
      rowGap={sectionGroupGap}
    >
      {!hasListRows ? <HomeTodoEmptyState /> : sections}
    </EgDataList>
  );
}