import { useNavigation } from "@react-navigation/native";
import type { StackNavigationProp } from "@react-navigation/stack";
import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import Animated from "react-native-reanimated";
import {
  EgDivider,
  EgIconListLatticeMobile,
  EgSymbol,
} from "@/eds/home-ui";
import {
  egTabBarScrollContentReserveWithSafeArea,
  shouldUseEgNavBarNativeStack,
} from "@/eds/nav-bar";
import { shouldUseEgTabBarNativeStack } from "@/eds/runtime";
import mobileTheme from "@/eds/tokens";
import { useEdsTapPressMotion } from "@/utils/edsMotion";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEdsPageSideInsets } from "@/hooks/useEdsPageSideInsets";
import { useTranslation } from "react-i18next";
import { useCregisNavBarScroll } from "@/hooks/useCregisNavBarScroll";
import { useEdsMainScrollLayout } from "@/hooks/useEdsMainScrollLayout";
import { useHomeLayout39QuickEntryColumnsPerRow } from "@/scenes/home/homeLayout39Columns";
import { HomeTopBar } from "@/scenes/home/HomeTopBar";
import { useEdsTheme } from "@/hooks/useEdsTheme";
import { HomeTodoEmptyState } from "@/scenes/home/HomeTodoEmptyState";
import { HomeQuickServicesSheet } from "@/scenes/home/HomeQuickServicesSheet";
import {
  resolveQuickServices,
  type QuickServiceDef,
  type QuickServiceId,
} from "@/scenes/home/homeQuickServicesCatalog";
import { QuickServiceHomeIcon } from "@/scenes/home/homeQuickServiceIcons";
import {
  HomeTodoDetailSheet,
} from "@/scenes/home/HomeTodoDetailSheet";
import { HomeTodoSignMinerFeeSheet } from "@/scenes/home/HomeTodoSignMinerFeeSheet";
import { deferEgSheetsHandoff } from "@/scenes/shared/deferEgSheetsHandoff";
import { HomeTodoCallbackPushSheet } from "@/scenes/home/HomeTodoCallbackPushSheet";
import { HomeTodoConfirmSheet } from "@/scenes/home/HomeTodoConfirmSheet";
import { resolveHomeTodoReceiverAnomaly } from "@/scenes/home/homeTodoReceiverAnomaly";
import { useHomeTodoActionFlow } from "@/scenes/home/useHomeTodoActionFlow";
import type { HomeStackParamList } from "@/navigation/types";
import { filterHomeTodoItemsForUser } from "@/scenes/home/homeTodoVisibility";
import { HomeTodoFilterBar } from "@/scenes/home/HomeTodoFilterBar";
import { HomeSideToolbar } from "@/scenes/home/HomeSideToolbar";
import { homeScrollTopReserve } from "@/scenes/home/HomeTopBar";
import { EdsGlassScreenShell } from "@/scenes/shared/EdsGlassScreenShell";
import { TabContentWaveBlock, TabContentWaveScope } from "@/scenes/shared/TabContentWave";
import { SceneText } from "@/scenes/shared/SceneText";
import { HomeLayout39BalanceHeroBlock } from "@/scenes/home/HomeLayout39BalanceHeroBlock";
import { useHomeStore, type HomeTodoFilter, type HomeTodoItem } from "@/store";
import { useMultiSignInviteBannerReserve } from "@/scenes/shared/useMultiSignInviteBannerReserve";
import { nativeNavScrollSurfaceStyle } from "@/utils/nativeNavScrollSurface";
import {
  EG_DATA_LIST_SUB_TEXT_MAX_LINES,
  EgDataList,
  EgDataListPrimaryRow,
  EgDataListPrimaryText,
  EgDataListRow,
  EgDataListSubText,
} from "@/eds/data-list";
import { EgTag } from "@/eds/tag";
import { formatMobileListHm, formatMobileListMdHm } from "@/utils/formatMobileDateTime";
import { formatDisplayCryptoAmount } from "@/utils/formatTrimmedAmount";
import { getDataListRowLayout } from "@/scenes/shared/dataListLayout";
import {
  edsNavContentGap,
  edsPageBackground,
  edsPx,
  edsSceneContentInset,
} from "@/utils/edsTheme";
import { edsCryptoSymbolForCurrency } from "@/utils/edsCryptoSymbol";
import { overlayNavScrollSurfaceStyle } from "@/utils/nativeNavScrollSurface";
import { EG_SCROLL_INDICATOR_HIDDEN } from "@/eds/scroll-indicator";
import { isShellDebugEnabled } from "@/dev/shell-debug/shellDebugEnabled";
import { useShellDebugQaHomeTodoHandoff } from "@/dev/shell-debug/qa/useShellDebugQaHomeTodoHandoff";
import {
  HomeQaBalanceSkeleton,
  HomeQaQuickActionsSkeleton,
  HomeQaTodoDataSkeletonList,
  HomeQaTodoSectionSkeleton,
} from "@/dev/shell-debug/qa/HomeShellDebugQaPreviewViews";
import { useShellDebugQaHomePreviewStore } from "@/dev/shell-debug/useShellDebugQaHomePreviewStore";

/** 快捷入口点按缩小 · `scale-press-down-lg`。 */
const quickActionPressScale =
  mobileTheme.motion.scale["scale-press-down-lg"] as number;

function pressScaleSlack(layoutPx: number, activeScale: number) {
  return Math.max(
    1,
    Math.ceil((layoutPx * Math.abs(activeScale - 1)) / 2) + 1,
  );
}

type QuickActionProps = {
  label: string;
  accessibilityLabel: string;
  /** EDS symbol 名。 */
  iconName?: string;
  /** 非 symbol 图标（如 `EgIcon*`）— `iconSlot`。 */
  iconSlot?: ReactNode;
  onPress?: () => void;
};

/** 快捷入口 — 全平台 RN 圆底（`material-card-deep`），iOS 26+ 不走原生 Liquid Glass。 */
function HomeQuickAction({
  label,
  accessibilityLabel,
  iconName,
  iconSlot,
  onPress,
}: QuickActionProps) {
  const { colors, mode, spacing } = useEdsTheme();
  const tileSize = edsPx(spacing["capsule-xl"]);
  const tilePadding = edsPx(spacing["spacing-4"]);
  const labelGap = edsPx(spacing["spacing-2"]);
  const { animatedStyle, onPressIn, onPressOut, pressing } = useEdsTapPressMotion("lg");
  const tileSlack = pressScaleSlack(tileSize, quickActionPressScale);

  const icon = iconSlot ?? (
    iconName ? (
      <EgSymbol name={iconName} size="md" mode={mode} fillTone="primary" />
    ) : null
  );

  return (
    <View
      style={{
        width: tileSize,
        alignItems: "center",
        overflow: "visible",
        zIndex: pressing ? 1 : 0,
      }}
    >
      <Pressable
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={{
          width: tileSize,
          alignItems: "center",
          overflow: "visible",
        }}
      >
        <View
          style={{
            paddingTop: tileSlack,
            overflow: "visible",
          }}
        >
          <Animated.View
            style={[
              {
                width: tileSize,
                height: tileSize,
                padding: tilePadding,
                borderRadius: edsPx(spacing["radius-full"]),
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: String(colors["material-card-deep"]),
              },
              animatedStyle,
            ]}
          >
            {icon}
          </Animated.View>
        </View>
        <SceneText
          variant="footnotePrimary"
          numberOfLines={2}
          ellipsizeMode="tail"
          style={{
            marginTop: labelGap,
            textAlign: "center",
            width: tileSize,
            alignSelf: "center",
          }}
        >
          {label}
        </SceneText>
      </Pressable>
    </View>
  );
}

type HomeTodoRowProps = {
  item: HomeTodoItem;
  mode: ReturnType<typeof useEdsTheme>["mode"];
  spacing: ReturnType<typeof useEdsTheme>["spacing"];
  onPress?: () => void;
};

function HomeTodoRow({
  item,
  mode,
  spacing,
  onPress,
}: HomeTodoRowProps) {
  const { t } = useTranslation();
  const cryptoSymbol = edsCryptoSymbolForCurrency(item.currency);
  const amountLabel = formatDisplayCryptoAmount(item.amount);
  const amountA11y = `${amountLabel} ${item.currency}`;
  const isApprovalOrSign =
    item.category === "approval" || item.category === "sign";
  const occurredAt = item.detail.occurredAt || item.timestamp;
  const timeLabel = isApprovalOrSign
    ? formatMobileListHm(occurredAt)
    : formatMobileListMdHm(occurredAt);
  const showSignModeTag =
    isApprovalOrSign && item.walletSignMode === "multi";
  const signModeTagLabel = t("home.todoMultiSignTag");

  const mediaGap = edsPx(spacing["spacing-3"]);
  const avatarSize = edsPx(spacing["avatar-xl"]);
  const textStackGap = edsPx(spacing["spacing-05"]);
  const amountPrimary = `${amountLabel} ${item.currency}`;
  const layout = getDataListRowLayout(spacing);

  const leadSymbol = cryptoSymbol ? (
    <View
      style={{
        width: avatarSize,
        height: avatarSize,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <EgSymbol
        name={cryptoSymbol}
        mode={mode}
        displayPx={avatarSize}
        accessibilityLabel={item.currency}
      />
    </View>
  ) : (
    <View style={{ width: avatarSize, height: avatarSize }} />
  );

  const textColumn = isApprovalOrSign ? (
    <View style={{ flex: 1, minWidth: 0, gap: layout.titleSubGap }}>
      <EgDataListPrimaryRow
        mode={mode}
        tag={
          showSignModeTag ? (
            <EgTag
              family="system"
              variant="stroke-subtle"
              size="sm"
              rowAlign
              mode={mode}
              label={signModeTagLabel}
              accessibilityLabel={signModeTagLabel}
            />
          ) : undefined
        }
        trailing={
          <SceneText variant="bodySmallTertiary" numberOfLines={1}>
            {timeLabel}
          </SceneText>
        }
      >
        {amountPrimary}
      </EgDataListPrimaryRow>
      <EgDataListSubText
        mode={mode}
        segmentA={item.descriptionHighlight}
        segmentB={item.descriptionRest}
        boldSegmentA
        numberOfLines={EG_DATA_LIST_SUB_TEXT_MAX_LINES}
        ellipsizeMode="tail"
      />
    </View>
  ) : (
    <View
      style={{
        flex: 1,
        minWidth: 0,
        gap: textStackGap,
        alignSelf: "stretch",
      }}
    >
      <EgDataListPrimaryText mode={mode} numberOfLines={1}>
        {amountPrimary}
      </EgDataListPrimaryText>
      <EgDataListSubText
        mode={mode}
        segmentA={item.descriptionHighlight}
        segmentB={item.descriptionRest}
        boldSegmentA
        numberOfLines={EG_DATA_LIST_SUB_TEXT_MAX_LINES}
        ellipsizeMode="tail"
      />
      <SceneText variant="bodySmallSecondary" style={{ textAlign: "left" }}>
        {timeLabel}
      </SceneText>
    </View>
  );

  return (
    <EgDataListRow
      mode={mode}
      layout={layout}
      axis="row"
      gap={mediaGap}
      onPress={onPress}
      accessibilityLabel={amountA11y}
    >
      {leadSymbol}
      {textColumn}
    </EgDataListRow>
  );
}

function useVisibleHomeTodoItems(filter: HomeTodoFilter) {
  const todoItems = useHomeStore((state) => state.todoItems);
  const approvalOperable = useHomeStore((state) => state.todoApprovalOperable);
  const signOperable = useHomeStore((state) => state.todoSignOperable);
  const callbackViewable = useHomeStore((state) => state.todoCallbackViewable);
  const accountEmail = useHomeStore((state) => state.accountEmail);
  return useMemo(
    () =>
      filterHomeTodoItemsForUser(todoItems, {
        approvalOperable,
        signOperable,
        callbackViewable,
        accountEmail,
      }).filter((item) => item.category === filter),
    [accountEmail, approvalOperable, callbackViewable, filter, signOperable, todoItems],
  );
}

type HomeTodoListProps = {
  filter: HomeTodoFilter;
  previewMode: "empty" | "data-skeleton" | "off";
  onOpen: (item: HomeTodoItem) => void;
};

/** `EgTabBlock` 只在 `contentKey` 变化时换正文，条目字段更新由列表自身订阅 store。 */
function HomeTodoList({ filter, previewMode, onOpen }: HomeTodoListProps) {
  const { mode, spacing } = useEdsTheme();
  const items = useVisibleHomeTodoItems(filter);
  return (
    <EgDataList sceneContentInset={edsSceneContentInset(spacing)}>
      {previewMode === "data-skeleton" ? (
        <HomeQaTodoDataSkeletonList />
      ) : previewMode === "empty" || items.length === 0 ? (
        <HomeTodoEmptyState />
      ) : (
        items.map((item) => (
          <HomeTodoRow
            key={item.id}
            item={item}
            mode={mode}
            spacing={spacing}
            onPress={() => onOpen(item)}
          />
        ))
      )}
    </EgDataList>
  );
}

/** 首页 Tab · 主页排版冻结 @ git 39b93a5（与 `compare/home-layout-current` 互不影响）。 */
export function HomeScene() {
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList>>();
  const { t } = useTranslation();
  const { colors, mode, spacing } = useEdsTheme();
  const insets = useSafeAreaInsets();
  const sideInsets = useEdsPageSideInsets();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const nativeTabBar = shouldUseEgTabBarNativeStack();
  const { scrollOffset, onScroll, scrollEventThrottle } = useCregisNavBarScroll({
    /** 首页系统栏 `background: 'visible'` 常显 soft — 勿再 `setOptions` 切 hidden。 */
    nativeScrollEdge: !nativeNavBar,
  });
  const balanceVisible = useHomeStore((state) => state.balanceVisible);
  const totalBalanceDisplay = useHomeStore(
    (state) => state.totalBalanceDisplay,
  );
  const todoFilter = useHomeStore((state) => state.todoFilter);
  const filterCounts = useHomeStore((state) => state.filterCounts);
  const visibleTodoItems = useVisibleHomeTodoItems(todoFilter);
  const qaHomePreviewMode = useShellDebugQaHomePreviewStore((state) => state.mode);
  const qaHomePreviewActive =
    isShellDebugEnabled() && qaHomePreviewMode !== "off";
  const todoListPreviewMode =
    qaHomePreviewActive &&
    (qaHomePreviewMode === "empty" || qaHomePreviewMode === "data-skeleton")
      ? qaHomePreviewMode
      : "off";
  const toggleBalanceVisible = useHomeStore(
    (state) => state.toggleBalanceVisible,
  );
  const setTodoFilter = useHomeStore((state) => state.setTodoFilter);
  const quickEntryIds = useHomeStore((state) => state.quickEntryIds);
  const [quickServicesVisible, setQuickServicesVisible] = useState(false);
  const [todoSheetItem, setTodoSheetItem] = useState<HomeTodoItem | null>(null);
  const [todoSheetVisible, setTodoSheetVisible] = useState(false);
  const [todoMinerFeeItem, setTodoMinerFeeItem] = useState<HomeTodoItem | null>(null);
  const cancelMinerFeeOpenRef = useRef<(() => void) | null>(null);
  const openTodoSheet = useCallback((item: HomeTodoItem) => {
    setTodoMinerFeeItem(null);
    setTodoSheetItem(item);
    setTodoSheetVisible(true);
  }, []);
  const closeTodoSheet = useCallback(() => {
    setTodoSheetVisible(false);
  }, []);
  const closeTodoSheetAndMinerFee = useCallback(() => {
    closeTodoSheet();
    setTodoMinerFeeItem(null);
  }, [closeTodoSheet]);
  const dismissSingleSignMinerFee = useCallback(() => {
    setTodoMinerFeeItem(null);
  }, []);
  const openSingleSignMinerFeeRef = useRef<(item: HomeTodoItem) => void>(() => {});
  const openMinerFeeRecharge = useCallback(() => {
    dismissSingleSignMinerFee();
    closeTodoSheet();
    navigation.navigate("TeamCenter");
  }, [closeTodoSheet, dismissSingleSignMinerFee, navigation]);
  const todoFlow = useHomeTodoActionFlow({
    navigation,
    closeSheet: closeTodoSheetAndMinerFee,
    onOpenSingleSignMinerFee: (item) => openSingleSignMinerFeeRef.current(item),
  });
  const resetTodoFlow = todoFlow.resetFlow;
  openSingleSignMinerFeeRef.current = (item: HomeTodoItem) => {
    resetTodoFlow();
    cancelMinerFeeOpenRef.current?.();
    cancelMinerFeeOpenRef.current = deferEgSheetsHandoff(() => {
      setTodoMinerFeeItem(item);
    });
  };
  const onTodoSheetDismissed = useCallback(() => {
    resetTodoFlow();
    setTodoSheetVisible(false);
    setTodoSheetItem(null);
    setTodoMinerFeeItem(null);
  }, [resetTodoFlow]);
  const receiverAnomaly = todoFlow.pendingItem
    ? resolveHomeTodoReceiverAnomaly(todoFlow.pendingItem)
    : null;
  const receiverIntercept = receiverAnomaly?.intercept ?? null;
  const qaHandoff = useShellDebugQaHomeTodoHandoff({
    detailOpen: todoSheetItem != null || todoSheetVisible,
    closeAll: () => {
      todoFlow.resetFlow();
      setQuickServicesVisible(false);
      setTodoMinerFeeItem(null);
      closeTodoSheet();
    },
    openDetail: openTodoSheet,
    sign: (item) => todoFlow.requestSignAction({ action: "sign", item }),
    openMultiSign: (screen) => navigation.navigate(screen),
  });
  const quickEntryServices = useMemo(
    () => resolveQuickServices(quickEntryIds),
    [quickEntryIds],
  );
  const openQuickService = useCallback(
    (id: QuickServiceId) => {
      setQuickServicesVisible(false);
      if (id === "whitelist" || id === "blacklist") {
        navigation.navigate("Whitelist", { list: id, entry: Date.now() });
        return;
      }
      if (id === "amlAutoRule") {
        navigation.navigate("AmlAutoRules");
        return;
      }
      if (id === "amlQueryRecord") {
        navigation.navigate("AmlQueryRecords");
      }
    },
    [navigation],
  );
  const quickEntryPerRow = useHomeLayout39QuickEntryColumnsPerRow();
  const quickActionTileSize = edsPx(spacing["capsule-xl"]);
  const [quickActionsTrackWidth, setQuickActionsTrackWidth] = useState(0);
  const quickActionColumnGap = useMemo(() => {
    if (quickActionsTrackWidth <= 0) {
      return edsPx(spacing["spacing-4"]);
    }
    const free =
      quickActionsTrackWidth - quickEntryPerRow * quickActionTileSize;
    return Math.max(0, free / (quickEntryPerRow - 1));
  }, [quickActionTileSize, quickActionsTrackWidth, quickEntryPerRow, spacing]);

  const quickActionRows = useMemo(() => {
    type QuickActionCell =
      | { kind: "service"; service: QuickServiceDef }
      | { kind: "more" };
    const cells: QuickActionCell[] = quickEntryServices.map((service) => ({
      kind: "service",
      service,
    }));
    cells.push({ kind: "more" });
    const rows: QuickActionCell[][] = [];
    for (let index = 0; index < cells.length; index += quickEntryPerRow) {
      rows.push(cells.slice(index, index + quickEntryPerRow));
    }
    return rows;
  }, [quickEntryPerRow, quickEntryServices]);

  const navContentGap = edsNavContentGap(spacing);
  const sceneContentInset = edsSceneContentInset(spacing);
  const balanceLabelToAmountGap = edsPx(spacing["spacing-2"]);
  const balanceToQuickActionsGap = edsPx(spacing["spacing-5"]);
  const pageDividerMarginTop = edsPx(spacing["spacing-8"]);
  const pageDividerMarginBottom = edsPx(spacing["spacing-7"]);
  /** iOS 系统 Tab 已由 `automatic` inset 让位；此处只补末行与 TabBar 的间距。 */
  const tabBarReserve = nativeTabBar
    ? 0
    : egTabBarScrollContentReserveWithSafeArea(insets.bottom);
  const topReserve = homeScrollTopReserve(insets.top, navContentGap);
  const inviteBannerReserve = useMultiSignInviteBannerReserve();
  const scrollPaddingTop =
    (nativeNavBar ? navContentGap : topReserve) + inviteBannerReserve;
  const scrollPaddingBottom = tabBarReserve + edsPx(spacing["spacing-4"]);
  const scrollLayout = useEdsMainScrollLayout({
    layoutActive: nativeNavBar,
    paddingTop: scrollPaddingTop,
    paddingBottom: 0,
    contentExtentBottom: scrollPaddingBottom,
  });

  const balanceText = balanceVisible ? totalBalanceDisplay : "**********";
  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: { flex: 1, backgroundColor: edsPageBackground(colors) },
        content: {
          paddingHorizontal: sceneContentInset,
        },
        balanceSection: {},
        quickActions: {
          gap: edsPx(spacing["spacing-5"]),
          alignSelf: "stretch",
          marginTop: balanceToQuickActionsGap,
        },
        quickActionsRow: {
          flexDirection: "row",
          flexWrap: "nowrap",
          alignItems: "flex-start",
          justifyContent: "flex-start",
          alignSelf: "stretch",
          overflow: "visible",
        },
        quickActionsToTodoDivider: {
          marginTop: pageDividerMarginTop,
          marginBottom: pageDividerMarginBottom,
          marginHorizontal: -sceneContentInset,
          alignSelf: "stretch",
        },
        todoSection: {
          gap: edsPx(spacing["spacing-3"]),
          alignSelf: "stretch",
        },
      }),
    [
      balanceToQuickActionsGap,
      colors,
      sceneContentInset,
      pageDividerMarginBottom,
      pageDividerMarginTop,
      spacing,
    ],
  );

  const todoFilterOptions = useMemo(
    () => [
      {
        id: "approval" as const,
        label: t("home.filterApproval"),
        count: filterCounts.approval,
      },
      {
        id: "sign" as const,
        label: t("home.filterSign"),
        count: filterCounts.sign,
      },
      {
        id: "errorCallback" as const,
        label: t("home.filterErrorCallback"),
        count: filterCounts.errorCallback,
      },
    ],
    [filterCounts, t],
  );

  const scrollBody = (
    <TabContentWaveScope blockCount={3}>
      <TabContentWaveBlock index={0}>
      <View style={styles.balanceSection}>
        {qaHomePreviewActive && qaHomePreviewMode === "page-skeleton" ? (
          <HomeQaBalanceSkeleton />
        ) : (
          <HomeLayout39BalanceHeroBlock
            balanceVisible={balanceVisible}
            balanceText={balanceText}
            balanceLabel={t("home.estTotalValue")}
            mode={mode}
            colors={colors}
            spacing={spacing}
            labelToAmountGap={balanceLabelToAmountGap}
            onToggle={toggleBalanceVisible}
            hideBalanceLabel={t("home.hideBalance")}
            showBalanceLabel={t("home.showBalance")}
            assetChartLabel={t("home.assetDistribution")}
            amountTestID="home-balance-amount"
            assetChartTestID="home-balance-asset-chart"
          />
        )}
      </View>
      </TabContentWaveBlock>

      <TabContentWaveBlock index={1}>
      <View
        style={styles.quickActions}
        onLayout={(event) =>
          setQuickActionsTrackWidth(event.nativeEvent.layout.width)
        }
      >
        {qaHomePreviewActive && qaHomePreviewMode === "page-skeleton" ? (
          <HomeQaQuickActionsSkeleton />
        ) : (
        quickActionRows.map((row, rowIndex) => (
          <View
            key={`home-quick-row-${rowIndex}`}
            style={[styles.quickActionsRow, { gap: quickActionColumnGap }]}
          >
            {row.map((cell) =>
              cell.kind === "service" ? (
                <HomeQuickAction
                  key={cell.service.id}
                  label={t(cell.service.labelKey)}
                  accessibilityLabel={t(cell.service.labelKey)}
                  onPress={() => openQuickService(cell.service.id)}
                  iconSlot={
                    <QuickServiceHomeIcon
                      id={cell.service.id}
                      icon={cell.service.icon}
                      mode={mode}
                    />
                  }
                />
              ) : (
                <HomeQuickAction
                  key={`home-quick-more-${rowIndex}`}
                  label={t("home.more")}
                  accessibilityLabel={t("home.more")}
                  onPress={() => setQuickServicesVisible(true)}
                  iconSlot={
                    <EgIconListLatticeMobile
                      mode={mode}
                      size="md"
                      fillTone="primary"
                    />
                  }
                />
              ),
            )}
          </View>
        ))
        )}
      </View>
      </TabContentWaveBlock>

      <TabContentWaveBlock index={2}>
      <View style={styles.quickActionsToTodoDivider}>
        <EgDivider variant="page" mode={mode} />
      </View>

      <View
        style={[
          styles.todoSection,
          nativeNavBar && scrollLayout.contentOverflows
            ? { flexGrow: 1 }
            : !nativeNavBar
              ? { flexGrow: 1 }
              : null,
        ]}
      >
        {qaHomePreviewActive && qaHomePreviewMode === "page-skeleton" ? (
          <HomeQaTodoSectionSkeleton />
        ) : (
          <>
            <SceneText variant="title">{t("home.todoTitle")}</SceneText>
            <HomeTodoFilterBar
              options={todoFilterOptions}
              selectedId={todoFilter}
              onSelect={setTodoFilter}
              contentKey={`${todoFilter}:${todoListPreviewMode}:${visibleTodoItems
                .map((item) => item.id)
                .join(",")}`}
            >
              <HomeTodoList
                filter={todoFilter}
                previewMode={todoListPreviewMode}
                onOpen={openTodoSheet}
              />
            </HomeTodoFilterBar>
          </>
        )}
      </View>
      </TabContentWaveBlock>
    </TabContentWaveScope>
  );

  const homeTopBarOverlay = useMemo(
    () => <HomeTopBar scrollOffset={scrollOffset} />,
    [scrollOffset],
  );

  const homeScrollProps = {
    onScroll,
    scrollEventThrottle,
    scrollEnabled: scrollLayout.scrollEnabled,
    showsVerticalScrollIndicator: scrollLayout.showsVerticalScrollIndicator,
    bounces: scrollLayout.bounces,
    alwaysBounceVertical: scrollLayout.alwaysBounceVertical,
    overScrollMode: scrollLayout.overScrollMode,
    contentContainerStyle: [
      styles.content,
      scrollLayout.contentContainerExtras.flexGrow != null
        ? { flexGrow: scrollLayout.contentContainerExtras.flexGrow }
        : null,
      { paddingTop: scrollPaddingTop, paddingBottom: scrollPaddingBottom },
    ],
  };

  const scrollContent = (
    <View onLayout={scrollLayout.onContentLayout} collapsable={false}>
      {scrollBody}
    </View>
  );

  const homeSheets = (
    <>
      <HomeQuickServicesSheet
        visible={quickServicesVisible}
        onDismiss={() => setQuickServicesVisible(false)}
        onOpenService={openQuickService}
      />
      <HomeTodoDetailSheet
        visible={todoSheetVisible}
        item={todoSheetItem}
        onDismiss={onTodoSheetDismissed}
        onContentLayout={qaHandoff.onDetailContentLayout}
        onNavigateToApprovalVerify={todoFlow.requestApprovalVerify}
        onSignAction={todoFlow.requestSignAction}
        onCallbackPush={todoFlow.requestCallbackPush}
        onCallbackIgnore={todoFlow.requestCallbackIgnore}
      />
      <HomeTodoSignMinerFeeSheet
        visible={todoMinerFeeItem != null}
        item={todoMinerFeeItem}
        onDismiss={dismissSingleSignMinerFee}
        onConfirm={todoFlow.confirmSingleSignMinerFee}
        onRecharge={openMinerFeeRecharge}
      />
      <HomeTodoConfirmSheet
        visible={todoFlow.confirmKind === "receiver-anomaly"}
        title={receiverIntercept ? t(receiverIntercept.titleKey) : ""}
        body={
          receiverAnomaly && receiverIntercept
            ? t(receiverIntercept.bodyKey, receiverAnomaly.params)
            : ""
        }
        hideCancel
        confirmDanger={receiverIntercept?.canContinue ?? false}
        confirmLabel={
          receiverIntercept?.canContinue
            ? t("home.todoReceiverDangerContinue")
            : t("systemMessage.gotIt")
        }
        onConfirm={
          receiverIntercept?.canContinue ? todoFlow.confirmReceiverRisk : todoFlow.dismissConfirm
        }
        onDismiss={todoFlow.dismissConfirm}
        confirmTestID="home-todo-receiver-anomaly-confirm"
      />
      <HomeTodoConfirmSheet
        visible={todoFlow.confirmKind === "shard"}
        title={t("home.todoShardTitle")}
        body={t("home.todoShardBody")}
        confirmLabel={t("home.todoShardImport")}
        onConfirm={todoFlow.confirmPrimary}
        onDismiss={todoFlow.dismissConfirm}
        confirmTestID="home-todo-shard-import"
      />
      <HomeTodoConfirmSheet
        visible={todoFlow.confirmKind === "blacklist"}
        title={t("home.todoBlacklistTitle")}
        body={t("home.todoBlacklistBody")}
        hideCancel
        onConfirm={todoFlow.dismissConfirm}
        onDismiss={todoFlow.dismissConfirm}
      />
      <HomeTodoConfirmSheet
        visible={todoFlow.confirmKind === "quota-team"}
        title={t("home.todoQuotaInsufficientTitle")}
        body={t("home.todoQuotaInsufficientBody", {
          remaining: todoFlow.quotaCopy.remainingUsd,
        })}
        confirmLabel={t("home.todoRaiseQuota")}
        hideCancel
        onConfirm={todoFlow.confirmPrimary}
        onDismiss={todoFlow.dismissConfirm}
      />
      <HomeTodoConfirmSheet
        visible={todoFlow.confirmKind === "quota-fee"}
        title={t("home.todoOverageTitle")}
        body={t("home.todoOverageBody", {
          remaining: todoFlow.quotaCopy.remainingUsd,
          fee: todoFlow.quotaCopy.feeUsd,
        })}
        confirmLabel={t("home.todoContinueSend")}
        extraConfirmLabel={t("home.todoRaiseQuota")}
        hideCancel
        onConfirm={todoFlow.confirmContinueSend}
        onExtraConfirm={todoFlow.confirmPrimary}
        onDismiss={todoFlow.dismissConfirm}
      />
      <HomeTodoConfirmSheet
        visible={todoFlow.confirmKind === "callback-ignore"}
        title={t("home.todoCallbackIgnoreTitle")}
        body={t("home.todoCallbackIgnoreBody")}
        onConfirm={todoFlow.confirmPrimary}
        onDismiss={todoFlow.dismissConfirm}
        confirmTestID="home-todo-callback-ignore-confirm"
      />
      <HomeTodoCallbackPushSheet
        visible={todoFlow.pushSheetVisible}
        defaultUrl={todoFlow.pendingItem?.callbackUrl ?? ""}
        onConfirm={todoFlow.confirmPush}
        onDismiss={todoFlow.dismissPush}
      />
    </>
  );

  if (nativeNavBar) {
    return (
      <>
        {/*
          iOS 26+ 系统 Nav scroll edge（hidden→soft）要求 ScrollView 为屏内首子视图；
          勿用带底色的外层 View 包在 ScrollView 外（会断 UIKit 链、落 automatic/hard）。
        */}
        <ScrollView
          style={[styles.root, nativeNavScrollSurfaceStyle(colors), sideInsets]}
          contentInsetAdjustmentBehavior="automatic"
          onLayout={scrollLayout.onViewportLayout}
          {...homeScrollProps}
          {...EG_SCROLL_INDICATOR_HIDDEN}
        >
          {scrollContent}
        </ScrollView>
        <HomeSideToolbar />
        {homeSheets}
      </>
    );
  }

  return (
    <EdsGlassScreenShell style={styles.root} overlay={homeTopBarOverlay}>
      <HomeSideToolbar />
      <ScrollView
        style={[overlayNavScrollSurfaceStyle(), sideInsets]}
        nestedScrollEnabled
        contentInsetAdjustmentBehavior="never"
        onScroll={onScroll}
        scrollEventThrottle={scrollEventThrottle}
        bounces
        alwaysBounceVertical
        overScrollMode="always"
        contentContainerStyle={[
          styles.content,
          { flexGrow: 1 },
          { paddingTop: scrollPaddingTop, paddingBottom: scrollPaddingBottom },
        ]}
        {...EG_SCROLL_INDICATOR_HIDDEN}
      >
        {scrollBody}
      </ScrollView>
      {homeSheets}
    </EdsGlassScreenShell>
  );
}
