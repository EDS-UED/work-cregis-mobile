import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import {
  EgDivider,
  EgSymbol,
} from "@/eds/home-ui";
import {
  egTabBarScrollContentReserveWithSafeArea,
  shouldUseEgNavBarNativeStack,
} from "@/eds/nav-bar";
import { shouldUseEgTabBarNativeStack } from "@/eds/runtime";
import mobileTheme from "@/eds/tokens";
import { edsMotionSpring } from "@/utils/edsMotion";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEdsPageSideInsets } from "@/hooks/useEdsPageSideInsets";
import { useTranslation } from "react-i18next";
import { useNavigation, type NavigationProp } from "@react-navigation/native";

import { useCregisNavBarScroll } from "@/hooks/useCregisNavBarScroll";
import type { HomeStackParamList } from "@/navigation/types";
import { useEdsMainScrollLayout } from "@/hooks/useEdsMainScrollLayout";
import { useEdsTheme } from "@/hooks/useEdsTheme";
import { HomeTodoEmptyState } from "@/scenes/home/HomeTodoEmptyState";
import { HomeQuickServicesSheet } from "@/scenes/home/HomeQuickServicesSheet";
import {
  resolveQuickServices,
  type QuickServiceDef,
  type QuickServiceId,
} from "@/scenes/home/homeQuickServicesCatalog";
import { QuickServiceHomeIcon } from "@/scenes/home/homeQuickServiceIcons";
import { HomeTodoDetailSheet } from "@/scenes/home/HomeTodoDetailSheet";
import { HomeTodoFilterBar } from "@/scenes/home/HomeTodoFilterBar";
import { HomeSideToolbar } from "@/scenes/home/HomeSideToolbar";
import { HomeTopBar, homeScrollTopReserve } from "@/scenes/home/HomeTopBar";
import { EdsGlassScreenShell } from "@/scenes/shared/EdsGlassScreenShell";
import { TabContentWaveBlock, TabContentWaveScope } from "@/scenes/shared/TabContentWave";
import { SceneText } from "@/scenes/shared/SceneText";
import { BalanceHeroBlock } from "@/scenes/shared/BalanceHeroBlock";
import { useHomeStore, type HomeTodoFilter, type HomeTodoItem } from "@/store";
import { nativeNavScrollSurfaceStyle } from "@/utils/nativeNavScrollSurface";
import {
  EG_DATA_LIST_SUB_TEXT_MAX_LINES,
  EgDataList,
  EgDataListPrimaryText,
  EgDataListRow,
  EgDataListSubText,
} from "@/eds/data-list";
import { formatMobileListMdHm } from "@/utils/formatMobileDateTime";
import { formatDisplayCryptoAmount } from "@/utils/formatTrimmedAmount";
import { useMultiSignInviteBannerReserve } from "@/scenes/shared/useMultiSignInviteBannerReserve";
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
import {
  HomeQaBalanceSkeleton,
  HomeQaQuickActionsSkeleton,
  HomeQaTodoDataSkeletonList,
  HomeQaTodoSectionSkeleton,
} from "@/dev/shell-debug/qa/HomeShellDebugQaPreviewViews";
import { useShellDebugQaHomePreviewStore } from "@/dev/shell-debug/useShellDebugQaHomePreviewStore";

const pressSnappySpring = edsMotionSpring("snappy");
const pressMotionSpring = edsMotionSpring("press");

/** 快捷入口点按缩小 · `scale-press-down-lg`。 */
const quickActionPressScale =
  mobileTheme.motion.scale["scale-press-down-lg"] as number;
/** 主页快捷入口卡片固定宽（pt）· 超出屏宽横滑。 */
const HOME_QUICK_ACTION_TILE_WIDTH_PX = 104;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function usePressScaleMotion(
  activeScale: number,
  springConfig = pressMotionSpring,
) {
  const [pressing, setPressing] = useState(false);
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(
    () => ({
      transform: [{ scale: scale.value }],
    }),
    [scale],
  );
  const onPressIn = useCallback(() => {
    setPressing(true);
    scale.value = withSpring(activeScale, springConfig);
  }, [activeScale, scale, springConfig]);
  const onPressOut = useCallback(() => {
    setPressing(false);
    scale.value = withSpring(1, springConfig);
  }, [scale, springConfig]);
  return { animatedStyle, onPressIn, onPressOut, pressing };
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

/**
 * 快捷入口 — 固定宽 104 · 高度随内容 · `radius-md`（20px）· 文案在容器内。
 */
function HomeQuickAction({
  label,
  accessibilityLabel,
  iconName,
  iconSlot,
  onPress,
}: QuickActionProps) {
  const { colors, mode, spacing } = useEdsTheme();
  const tilePadding = edsPx(spacing["spacing-4"]);
  const iconToLabelGap = edsPx(spacing["spacing-3"]);
  const tileRadius = edsPx(spacing["radius-md"]);
  const { animatedStyle, onPressIn, onPressOut, pressing } = usePressScaleMotion(
    quickActionPressScale,
    pressSnappySpring,
  );

  const icon = iconSlot ?? (
    iconName ? (
      <EgSymbol
        name={iconName}
        size="md"
        mode={mode}
        strokeColorToken="stroke-decor"
      />
    ) : null
  );

  return (
    <View
      style={{
        width: HOME_QUICK_ACTION_TILE_WIDTH_PX,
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
        style={{ width: HOME_QUICK_ACTION_TILE_WIDTH_PX, overflow: "visible" }}
      >
        <Animated.View
          style={[
            {
              width: HOME_QUICK_ACTION_TILE_WIDTH_PX,
              padding: tilePadding,
              borderRadius: tileRadius,
              alignItems: "center",
              justifyContent: "center",
              gap: iconToLabelGap,
              backgroundColor: String(colors["material-brand-weaken"]),
            },
            animatedStyle,
          ]}
        >
          {icon}
          <SceneText
            variant="detailStrong"
            numberOfLines={2}
            ellipsizeMode="tail"
            style={{
              textAlign: "center",
              alignSelf: "stretch",
              color: String(colors["text-decor"]),
            }}
          >
            {label}
          </SceneText>
        </Animated.View>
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
  const cryptoSymbol = edsCryptoSymbolForCurrency(item.currency);
  const amountLabel = formatDisplayCryptoAmount(item.amount);
  const amountA11y = `${amountLabel} ${item.currency}`;
  const timeLabel = formatMobileListMdHm(item.detail.occurredAt || item.timestamp);

  const mediaGap = edsPx(spacing["spacing-3"]);
  const avatarSize = edsPx(spacing["avatar-xl"]);
  const amountToCurrencyGap = edsPx(spacing["spacing-2"]);
  const textStackGap = edsPx(spacing["spacing-05"]);
  const layout = getDataListRowLayout(spacing);

  return (
    <EgDataListRow
      mode={mode}
      layout={layout}
      axis="row"
      gap={mediaGap}
      onPress={onPress}
      accessibilityLabel={amountA11y}
    >
      {cryptoSymbol ? (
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
      )}
      <View
        style={{
          flex: 1,
          minWidth: 0,
          gap: textStackGap,
          alignSelf: "stretch",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "baseline",
            flexWrap: "wrap",
            gap: amountToCurrencyGap,
            alignSelf: "stretch",
          }}
        >
          <EgDataListPrimaryText mode={mode}>{amountLabel}</EgDataListPrimaryText>
          <EgDataListPrimaryText mode={mode}>{item.currency}</EgDataListPrimaryText>
        </View>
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
    </EgDataListRow>
  );
}

/** 交易记录 Tab · 冻结「当前版」主页（改 `src/scenes/home/HomeScene` 不影响此文件）。 */
export function CompareHomeLayoutCurrentScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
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
  const todoItems = useHomeStore((state) => state.todoItems);
  const visibleTodoItems = useMemo(
    () => todoItems.filter((item) => item.category === todoFilter),
    [todoFilter, todoItems],
  );
  const qaHomePreviewMode = useShellDebugQaHomePreviewStore((state) => state.mode);
  const qaHomePreviewActive =
    isShellDebugEnabled() && qaHomePreviewMode !== "off";
  const qaForceTodoEmpty =
    qaHomePreviewActive && qaHomePreviewMode === "empty";
  const toggleBalanceVisible = useHomeStore(
    (state) => state.toggleBalanceVisible,
  );
  const setTodoFilter = useHomeStore((state) => state.setTodoFilter);
  const quickEntryIds = useHomeStore((state) => state.quickEntryIds);
  const [quickServicesVisible, setQuickServicesVisible] = useState(false);
  const [todoSheetItem, setTodoSheetItem] = useState<HomeTodoItem | null>(null);
  const [todoSheetVisible, setTodoSheetVisible] = useState(false);
  const quickEntryServices = useMemo(
    () => resolveQuickServices(quickEntryIds),
    [quickEntryIds],
  );
  const openQuickService = useCallback(
    (id: QuickServiceId) => {
      setQuickServicesVisible(false);
      if (id === "whitelist" || id === "blacklist") {
        navigation.navigate("Whitelist", { list: id, entry: Date.now() });
      }
    },
    [navigation],
  );
  const quickActionCells = useMemo(() => {
    type QuickActionCell =
      | { kind: "service"; service: QuickServiceDef }
      | { kind: "more" };
    const cells: QuickActionCell[] = quickEntryServices.map((service) => ({
      kind: "service",
      service,
    }));
    cells.push({ kind: "more" });
    return cells;
  }, [quickEntryServices]);

  const navContentGap = edsNavContentGap(spacing);
  const sceneContentInset = edsSceneContentInset(spacing);
  const balanceLabelToAmountGap = edsPx(spacing["spacing-2"]);
  const balanceToQuickActionsGap = edsPx(spacing["spacing-5"]);
  const pageDividerMarginTop = edsPx(spacing["spacing-8"]);
  const pageDividerMarginBottom = edsPx(spacing["spacing-7"]);
  const tabBarReserve = nativeTabBar
    ? 0
    : egTabBarScrollContentReserveWithSafeArea(insets.bottom);
  const topReserve = homeScrollTopReserve(insets.top, navContentGap);
  const inviteBannerReserve = useMultiSignInviteBannerReserve();
  const scrollPaddingTop =
    (nativeNavBar ? navContentGap : topReserve) + inviteBannerReserve;
  const scrollPaddingBottom = tabBarReserve;
  const scrollLayout = useEdsMainScrollLayout({
    layoutActive: nativeNavBar,
    paddingTop: scrollPaddingTop,
    paddingBottom: scrollPaddingBottom,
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
          alignSelf: "stretch",
          marginTop: balanceToQuickActionsGap,
        },
        quickActionsScroll: {
          marginHorizontal: -sceneContentInset,
          alignSelf: "stretch",
          overflow: "visible",
        },
        quickActionsScrollContent: {
          flexDirection: "row",
          alignItems: "flex-start",
          paddingHorizontal: sceneContentInset,
          gap: edsPx(spacing["spacing-2-5"]),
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
          <BalanceHeroBlock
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
      <View style={styles.quickActions}>
        {qaHomePreviewActive && qaHomePreviewMode === "page-skeleton" ? (
          <HomeQaQuickActionsSkeleton />
        ) : (
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          style={styles.quickActionsScroll}
          contentContainerStyle={styles.quickActionsScrollContent}
          {...EG_SCROLL_INDICATOR_HIDDEN}
        >
          {quickActionCells.map((cell, cellIndex) =>
            cell.kind === "service" ? (
              <HomeQuickAction
                key={cell.service.id}
                label={t(cell.service.labelKey)}
                accessibilityLabel={t(cell.service.labelKey)}
                onPress={
                  (cell.service.id === "whitelist" ||
                    cell.service.id === "blacklist")
                    ? () => openQuickService(cell.service.id)
                    : undefined
                }
                iconSlot={
                  <QuickServiceHomeIcon
                    id={cell.service.id}
                    icon={cell.service.icon}
                    mode={mode}
                    homeQuickEntryDecor
                  />
                }
              />
            ) : (
              <HomeQuickAction
                key={`home-quick-more-${cellIndex}`}
                label={t("home.more")}
                accessibilityLabel={t("home.more")}
                onPress={() => setQuickServicesVisible(true)}
                iconSlot={
                  <EgSymbol
                    name="eds-list-lattice-mobile"
                    mode={mode}
                    size="md"
                    strokeColorToken="stroke-decor"
                    accessibilityLabel=""
                  />
                }
              />
            ),
          )}
        </ScrollView>
        )}
      </View>
      </TabContentWaveBlock>

      <HomeQuickServicesSheet
        visible={quickServicesVisible}
        onDismiss={() => setQuickServicesVisible(false)}
        onOpenService={openQuickService}
      />

      <HomeTodoDetailSheet
        visible={todoSheetVisible}
        item={todoSheetItem}
        onDismiss={() => {
          setTodoSheetVisible(false);
          setTodoSheetItem(null);
        }}
      />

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
              contentKey={todoFilter}
            >
              <EgDataList sceneContentInset={sceneContentInset}>
                {qaHomePreviewActive && qaHomePreviewMode === "data-skeleton" ? (
                  <HomeQaTodoDataSkeletonList />
                ) : qaForceTodoEmpty || visibleTodoItems.length === 0 ? (
                  <HomeTodoEmptyState />
                ) : (
                  visibleTodoItems.map((item) => (
                    <HomeTodoRow
                      key={item.id}
                      item={item}
                      mode={mode}
                      spacing={spacing}
                      onPress={() => {
                        setTodoSheetItem(item);
                        setTodoSheetVisible(true);
                      }}
                    />
                  ))
                )}
              </EgDataList>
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
      { paddingTop: scrollPaddingTop },
      scrollLayout.contentContainerExtras.paddingBottom != null
        ? { paddingBottom: scrollLayout.contentContainerExtras.paddingBottom }
        : null,
    ],
  };

  const scrollContent = (
    <View onLayout={scrollLayout.onContentLayout} collapsable={false}>
      {scrollBody}
    </View>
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
    </EdsGlassScreenShell>
  );
}
