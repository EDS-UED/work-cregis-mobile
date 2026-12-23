import { useCallback, useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import type { StackScreenProps } from '@react-navigation/stack';
import { EgButtonGlass } from '@/eds/button-glass';
import { EgSymbol } from '@/eds/home-ui';
import { egTabBarScrollContentReserveWithSafeArea } from '@/eds/nav-bar';
import { shouldUseEgTabBarNativeStack } from '@/eds/runtime';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import {
  CollaborationDetailPage,
  type CollaborationDetailParams,
} from '@/scenes/collaboration/CollaborationDetailScene';
import { CollaborationTodoRow } from '@/scenes/collaboration/CollaborationTodoRow';
import { CregisSplitPage, useCregisSplitPage } from '@/scenes/shared/CregisSplitPage';
import { SceneText } from '@/scenes/shared/SceneText';
import { useMultiSignInviteBannerReserve } from '@/scenes/shared/useMultiSignInviteBannerReserve';
import { TabContentWaveBlock, TabContentWaveScope } from '@/scenes/shared/TabContentWave';
import { EgDataList } from '@/eds/data-list';
import type { CollaborationStackParamList } from '@/navigation/types';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { useEdsPageSideInsets } from '@/hooks/useEdsPageSideInsets';
import { useCollaborationStore, type CollaborationItem } from '@/store';
import {
  edsNavContentGap,
  edsPageBackground,
  edsPx,
  edsSceneContentInset,
} from '@/utils/edsTheme';
import { EG_SCROLL_INDICATOR_HIDDEN } from '@/eds/scroll-indicator';
import { formatDisplayCryptoAmount } from '@/utils/formatTrimmedAmount';

type Props = StackScreenProps<CollaborationStackParamList, 'CollaborationList'>;

function collaborationRowTitle(item: CollaborationItem) {
  return `${formatDisplayCryptoAmount(item.amount)} ${item.currency}`;
}

/** 协作根页无顶栏。有邀请条时，正文从条下 `spacing-2` 起排。 */
function collaborationListPaddingTop(
  spacing: ReturnType<typeof useEdsTheme>['spacing'],
  insetTop: number,
  inviteBannerReserve: number,
) {
  if (inviteBannerReserve <= 0) {
    return edsNavContentGap(spacing);
  }
  const brandStrip = edsPx(spacing['spacing-2']);
  const sheetPad = edsPx(spacing['spacing-4']);
  return Math.max(
    edsNavContentGap(spacing),
    insetTop + edsPx(spacing['spacing-2']) + inviteBannerReserve - brandStrip - sheetPad,
  );
}

export function CollaborationListScene({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors, mode, spacing } = useEdsTheme();
  const inviteBannerReserve = useMultiSignInviteBannerReserve();
  const insets = useSafeAreaInsets();
  const nativeTabBar = shouldUseEgTabBarNativeStack();
  const tabBarReserve = nativeTabBar
    ? 0
    : egTabBarScrollContentReserveWithSafeArea(insets.bottom);

  const isFocused = useIsFocused();
  const items = useCollaborationStore((state) => state.items);
  const headerBadgeCount = useCollaborationStore((state) => state.headerBadgeCount);
  const totalPendingCount = useCollaborationStore((state) => state.totalPendingCount);
  /** null = 并排时默认首条。 */
  const split = useCregisSplitPage<CollaborationDetailParams | null>(null);
  const firstItem = items[0];
  const defaultDetail = firstItem
    ? { id: firstItem.id, title: collaborationRowTitle(firstItem) }
    : null;

  const openDetail = (item: CollaborationItem) => {
    const params = { id: item.id, title: collaborationRowTitle(item) };
    split.open(params, () => navigation.navigate('CollaborationDetail', params));
  };

  const signKindLabel = useCallback(
    (kind: CollaborationItem['signKind']) => {
      if (kind === 'single') return t('scenes.collaborationSignSingle');
      if (kind === 'multi') return t('scenes.collaborationSignMulti');
      return t('scenes.collaborationSignApproval');
    },
    [t],
  );

  const actionLine = useCallback(
    (item: CollaborationItem) => t(`scenes.collaborationAction_${item.actionKey}`),
    [t],
  );

  const inSplitPane = split.isSplit && isFocused;
  const pageBg = inSplitPane ? 'transparent' : edsPageBackground(colors);
  const sideInsets = useEdsPageSideInsets(inSplitPane);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: { flex: 1, backgroundColor: pageBg },
        brandStrip: {
          height: edsPx(spacing['spacing-2']),
          backgroundColor: String(colors.brand),
        },
        sheet: {
          flex: 1,
          borderTopLeftRadius: edsPx(spacing['radius-lg']),
          borderTopRightRadius: edsPx(spacing['radius-lg']),
          backgroundColor: pageBg,
          paddingTop: edsPx(spacing['spacing-4']),
        },
        content: {
          paddingHorizontal: edsSceneContentInset(spacing),
          gap: edsPx(spacing['spacing-5']),
        },
        headerRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        },
        titleCluster: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: edsPx(spacing['spacing-2']),
        },
        countBadge: {
          paddingHorizontal: edsPx(spacing['spacing-2']),
          paddingVertical: edsPx(spacing['spacing-05']),
          borderRadius: edsPx(spacing['radius-sm']),
          backgroundColor: String(colors['material-card-deep']),
        },
        actions: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: edsPx(spacing['spacing-2-5']),
        },
      }),
    [colors, pageBg, spacing],
  );

  const list = (
    <View style={styles.root}>
      <View style={styles.brandStrip} />
      <View style={styles.sheet}>
        <ScrollView
          style={sideInsets}
          contentContainerStyle={[
            styles.content,
            {
              paddingBottom: tabBarReserve + edsPx(spacing['spacing-8']),
              paddingTop: collaborationListPaddingTop(
                spacing,
                insets.top,
                inviteBannerReserve,
              ),
            },
          ]}
          {...EG_SCROLL_INDICATOR_HIDDEN}
        >
          <TabContentWaveScope blockCount={3}>
          <TabContentWaveBlock index={0}>
          <View style={styles.headerRow}>
            <View style={styles.titleCluster}>
              <SceneText variant="title">{t('scenes.collaborationTodoTitle')}</SceneText>
              <View style={styles.countBadge}>
                <SceneText variant="footnotePrimary">{headerBadgeCount}</SceneText>
              </View>
              <EgSymbol
                name="eds-arrow-down-mini-ios"
                size="sm"
                mode={mode}
                strokeColorToken="text-base-secondary"
              />
            </View>
            <View style={styles.actions}>
              <EgButtonGlass
                kind="icon"
                iconCount={1}
                size="md"
                mode={mode}
                icon="eds-search"
                accessibilityLabel={t('scenes.collaborationSearch')}
              />
              <EgButtonGlass
                kind="icon"
                iconCount={1}
                size="md"
                mode={mode}
                icon="eds-more-ios"
                accessibilityLabel={t('scenes.collaborationMore')}
              />
            </View>
          </View>
          </TabContentWaveBlock>

          <TabContentWaveBlock index={1}>
          <SceneText variant="bodySmallSecondary">
            {t('scenes.collaborationPendingSummary', { count: totalPendingCount })}
          </SceneText>
          </TabContentWaveBlock>

          <TabContentWaveBlock index={2}>
          <EgDataList sceneContentInset={edsSceneContentInset(spacing)}>
            {items.map((item) => (
              <CollaborationTodoRow
                key={item.id}
                item={item}
                signKindLabel={signKindLabel(item.signKind)}
                actionLine={actionLine(item)}
                onPress={() => openDetail(item)}
              />
            ))}
          </EgDataList>
          </TabContentWaveBlock>
          </TabContentWaveScope>
        </ScrollView>
      </View>
    </View>
  );

  /** 未聚焦时不跑 EgSplitPage（iOS 26 原生 Tab 会预挂栈 · 避免 Duo 宽屏后台并排闪屏）。 */
  if (!isFocused) {
    return list;
  }

  return (
    <CregisSplitPage
      state={split}
      auxiliary={list}
      renderPrimary={(selection) => {
        const detail = selection ?? defaultDetail;
        return detail ? <CollaborationDetailPage key={detail.id} {...detail} /> : null;
      }}
    />
  );
}
