import type { ComponentRef, PropsWithChildren, ReactElement, ReactNode } from 'react';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { useNavigation } from '@react-navigation/native';
import {
  EgNavBar,
  EG_NAV_BAR_PADDING_BOTTOM,
  EG_NAV_BAR_PADDING_HORIZONTAL,
  EG_NAV_BAR_PADDING_TOP,
  egNavBarScrollContentReserve,
  egTabBarScrollContentReserveWithSafeArea,
  egNavBarNativeStackOptions,
  shouldUseEgNavBarNativeStack,
  useEgNavBarScroll,
} from '@/eds/nav-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { useEgSplitPagePane, type EgSplitPageNavBar } from '@/eds/split-page';
import { useEdsMainScrollLayout } from '@/hooks/useEdsMainScrollLayout';
import { useEdsPageSideInsets } from '@/hooks/useEdsPageSideInsets';
import { useHideTabBarForInnerPage } from '@/hooks/useHideTabBarForInnerPage';
import { useTabBarPersistent } from '@/hooks/useTabBarPersistent';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  useCregisSplitNavBarRegistry,
  useIsCregisSplitPrimaryPane,
  type CregisNavAction,
} from '@/scenes/shared/CregisSplitPage';
import { EdsGlassScreenShell } from '@/scenes/shared/EdsGlassScreenShell';
import { SceneText } from '@/scenes/shared/SceneText';
import { useMultiSignInviteBannerReserve } from '@/scenes/shared/useMultiSignInviteBannerReserve';
import {
  TabContentWaveBlock,
  TabContentWaveScope,
} from '@/scenes/shared/TabContentWave';
import {
  edsNavContentGap,
  edsPageBackground,
  edsPageCardBackground,
  edsPx,
  edsSceneContentInset,
} from '@/utils/edsTheme';
import {
  nativeNavScrollSurfaceStyle,
  overlayNavScrollSurfaceStyle,
} from '@/utils/nativeNavScrollSurface';

type SceneScaffoldProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  showNavBack?: boolean;
  /** 设置等分组卡片页 — `box-page-card`。 */
  pageBackground?: 'default' | 'card';
  /** 覆盖内容区左右边距（px）；默认 `edsSceneContentInset`。 */
  contentPaddingHorizontal?: number;
  /** 覆盖内容区底边距（px）；默认 `edsSceneContentInset`。 */
  contentPaddingBottom?: number;
  /** 覆盖导航底到正文间距（px）；默认 `edsNavContentGap`。 */
  navToContentGap?: number;
  /** 系统栏 / RN overlay 栏自定义标题（如团队头像 + 下拉）。 */
  customHeaderTitle?: () => ReactElement;
  /** 顶栏主标题（默认展示；团队中心等仅右栏胶囊时可关）。 */
  showNavTitle?: boolean;
  /** overlay 顶栏右侧槽（iOS 26+ 系统栏请走 Stack `screenOptions`）。 */
  overlayNavTrailing?: ReactNode;
  /**
   * 分栏栏内顶栏右操作（`EgSplitPage` 绘制 · 横向贴边栏图标操作移入侧边工具栏）。
   * 有右区的页须与 {@link overlayNavTrailing} / Stack 右区同源声明。
   */
  navRight?: CregisNavAction;
  /** 短页滚动闸（与首页 `useEdsMainScrollLayout`）：未溢出隐藏滚动条、不撑 `flexGrow`。 */
  shortPageScrollLayout?: boolean;
  /** 关闭正文滚动。内容仍留在页壳原位。 */
  bodyScrollEnabled?: boolean;
  /** 覆盖正文 `ScrollView` 纵轴滚动条；未设时短页闸溢出后才显示。 */
  bodyShowsVerticalScrollIndicator?: boolean;
  /** 屏底固定区（如搜索条）· 不随正文滚动；仍走外壳 `ScrollView` 以保留 NavBar 滚动联动。 */
  fixedBottomChrome?: ReactNode;
  /** 为 {@link fixedBottomChrome} 预留的列表底内边距（px）。 */
  fixedBottomChromeReserve?: number;
  /** 滚动区额外 `paddingRight`（极少用；`EgLocate` 须浮动 overlay · 勿为索引让位）。 */
  scrollContentPaddingRight?: number;
  /** 挂载在滚动层上的浮层（如字母索引）；层级低于 {@link fixedBottomChrome}。 */
  bodyScrollOverlay?: ReactNode;
  /** 正文 `ScrollView` ref（与 {@link bodyScrollOverlay} 联动）。 */
  onBodyScrollRef?: (ref: ComponentRef<typeof ScrollView> | null) => void;
  /**
   * Tab 根屏 · 切换 Tab 时内容波浪（单块包整段正文）。
   * 同 `EgPage` `contentWaveBlockCount`（须 > 0 且栈 `egContentWave` / 根 Tab `EgPageContentWaveScopeProvider`）。
   */
  tabContentWaveBlockCount?: number;
  /** {@link tabContentWaveBlockCount} 别名 · 与 EgPage 命名一致。 */
  contentWaveBlockCount?: number;
  /** 钉在正文顶部（分段、搜索）· 不随列表滚走。ScrollView 仍是屏内首子，以保留 iOS 26 顶栏滚动。 */
  pinnedHeader?: ReactNode;
  /** 同页多壳并存时，仅当前可见壳写 Stack 标题 / 分栏顶栏。 */
  syncNavigation?: boolean;
}>;

export function SceneScaffold({
  title,
  subtitle,
  showNavBack = false,
  pageBackground = 'default',
  contentPaddingHorizontal,
  contentPaddingBottom,
  navToContentGap,
  customHeaderTitle,
  showNavTitle = true,
  overlayNavTrailing,
  navRight,
  shortPageScrollLayout = false,
  bodyScrollEnabled = true,
  bodyShowsVerticalScrollIndicator,
  fixedBottomChrome,
  fixedBottomChromeReserve = 0,
  scrollContentPaddingRight,
  bodyScrollOverlay,
  onBodyScrollRef,
  tabContentWaveBlockCount,
  contentWaveBlockCount,
  pinnedHeader,
  syncNavigation = true,
  children,
}: SceneScaffoldProps) {
  const resolvedContentWaveBlocks = contentWaveBlockCount ?? tabContentWaveBlockCount;
  const { colors, mode, spacing } = useEdsTheme();
  const navigation = useNavigation();
  const nativeHeaderHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const { scrollOffset, onScroll, scrollEventThrottle } = useEgNavBarScroll({
    nativeScrollEdge: true,
  });
  /** 并排主视图 — 不接管 Stack 标题 / TabBar / 返回。 */
  const splitPrimary = useIsCregisSplitPrimaryPane();
  const showBack = showNavBack && !splitPrimary;

  useHideTabBarForInnerPage(showBack);
  /** RN 栈 / 非原生 Nav — overlay `EgNavBar`；iOS 26+ 由 `EgEdsAnimaPage` 系统栏承担。 */
  const overlayNav = !nativeNavBar;
  /**
   * `EgSplitPage` 栏内 — 顶栏由壳层固定在栏顶（本页只上报）、本栏独立滚动挂 `pane.scroll`；
   * 栏背景与左右让位归壳层（对齐 DS `EgPage`）。
   */
  const pane = useEgSplitPagePane();  const inSplitPane = pane != null;
  const tabBarPersistent = useTabBarPersistent();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  /**
   * Android 毛玻璃采样源是页壳 Backdrop。搜索条的 BlurView 若画在 Backdrop 里面，
   * 会去模糊包含自己的那一层，原生绘制递归，Expo Go 直接被系统杀掉，没有红屏。
   * 所以 overlay 路径把钉住的顶区抬到 Backdrop 外面，和导航栏一样作为兄弟层。
   */
  const [pinnedChromeHeight, setPinnedChromeHeight] = useState(0);
  const pageShowsTabBar = !showNavBack || tabBarPersistent;

  const tabBarReserve =
    overlayNav && pageShowsTabBar
      ? egTabBarScrollContentReserveWithSafeArea(insets.bottom)
      : 0;
  /** overlay 内页无 Tab · Android edge-to-edge 须让出系统导航栏，末行才能滚出。 */
  const overlayBottomReserve = pageShowsTabBar
    ? tabBarReserve
    : insets.bottom + edsSceneContentInset(spacing);
  const topReserve = overlayNav ? egNavBarScrollContentReserve(insets.top) : 0;
  const navContentGap = edsNavContentGap(spacing);
  const resolvedNavToContentGap = navToContentGap ?? navContentGap;
  const backLabel = t('common.back');

  const inviteBannerReserve = useMultiSignInviteBannerReserve();
  const nativeScrollPaddingTop = resolvedNavToContentGap + inviteBannerReserve;
  const nativeScrollPaddingBottom = tabBarReserve;
  const overlayScrollPaddingTop = topReserve + resolvedNavToContentGap + inviteBannerReserve;
  const overlayScrollPaddingBottom = overlayBottomReserve;

  const registerPaneNavBar = useCregisSplitNavBarRegistry();
  const paneName = pane?.pane;
  const navRightRef = useRef(navRight);
  navRightRef.current = navRight;
  /** 操作只按可见字段比对（`onPress` 走 ref）— 避免主视图每次重渲染重复上报。 */
  const navRightKey = navRight ? JSON.stringify(navRight) : '';
  const paneNavBar = useMemo<EgSplitPageNavBar | null>(() => {
    if (!paneName) return null;
    const right = navRightRef.current;
    return {
      title: showNavTitle ? title : undefined,
      back: showBack
        ? {
            accessibilityLabel: backLabel,
            onPress: () => {
              if (navigation.canGoBack()) navigation.goBack();
            },
          }
        : undefined,
      actions:
        navRightKey && right
          ? [{ ...right, onPress: () => navRightRef.current?.onPress?.() }]
          : undefined,
    };
  }, [backLabel, navRightKey, navigation, paneName, showBack, showNavTitle, title]);
  useLayoutEffect(() => {
    if (!registerPaneNavBar || !paneName) return;
    if (!syncNavigation || !registerPaneNavBar || !paneName) return;
    registerPaneNavBar(paneName, paneNavBar);
    return () => registerPaneNavBar(paneName, null);
  }, [paneName, paneNavBar, registerPaneNavBar, syncNavigation]);

  useLayoutEffect(() => {
    if (!syncNavigation || splitPrimary) return;
    /** 并排辅视图 — 系统栏整屏横跨两栏，须隐藏；顶栏改由 `EgSplitPage` 按栏绘制。 */
    if (inSplitPane) {
      navigation.setOptions({ headerShown: false, title });
      return;
    }
    if (nativeNavBar) {
      if (customHeaderTitle) {
        navigation.setOptions({ headerShown: true, headerTitle: customHeaderTitle });
        return;
      }
      if (!showNavTitle) {
        const hiddenTitle = egNavBarNativeStackOptions({
          title,
          showTitle: false,
          mode,
        });
        /** 只改标题可见性，勿展开整包 options（会冲掉 `unstable_headerLeftItems` 玻璃返回）。 */
        navigation.setOptions({
          headerShown: true,
          title: hiddenTitle.title,
          headerTitleStyle: hiddenTitle.headerTitleStyle,
        });
        return;
      }
      navigation.setOptions({ headerShown: true, title });
      return;
    }
    navigation.setOptions({ headerShown: false, title });
  }, [
    customHeaderTitle,
    inSplitPane,
    mode,
    nativeNavBar,
    navigation,
    showNavTitle,
    splitPrimary,
    syncNavigation,
  ]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: { flex: 1 },
        content: {
          paddingHorizontal:
            contentPaddingHorizontal ?? edsSceneContentInset(spacing),
          paddingBottom:
            contentPaddingBottom ?? edsSceneContentInset(spacing),
          gap: edsPx(spacing['spacing-3']),
        },
        subtitleBlock: {
          marginBottom: edsPx(spacing['spacing-1']),
        },
        navOverlayShell: {
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 10,
        },
        /** 钉住的搜索 / 分段。低于导航栏，高于 Backdrop，避免玻璃画进采样源。 */
        pinnedOverlay: {
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1,
        },
        navBackground: {
          ...StyleSheet.absoluteFill,
          zIndex: 0,
        },
        customTitleRow: {
          position: 'absolute',
          left: 0,
          right: 0,
          zIndex: 2,
          elevation: 2,
          paddingTop: EG_NAV_BAR_PADDING_TOP,
          paddingBottom: EG_NAV_BAR_PADDING_BOTTOM,
          paddingHorizontal: EG_NAV_BAR_PADDING_HORIZONTAL,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'box-none',
        },
        overlayNavTrailing: {
          position: 'absolute',
          right: EG_NAV_BAR_PADDING_HORIZONTAL,
          zIndex: 3,
          elevation: 3,
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'box-none',
        },
      }),
    [contentPaddingBottom, contentPaddingHorizontal, spacing],
  );

  const pageBg = inSplitPane
    ? 'transparent'
    : pageBackground === 'card'
      ? edsPageCardBackground(colors)
      : edsPageBackground(colors);
  const pageStyle = [styles.root, { backgroundColor: pageBg }];
  const sideInsets = useEdsPageSideInsets(inSplitPane);

  const sceneContentPaddingBottom = edsSceneContentInset(spacing);
  /**
   * 内页常驻 Tab 在屏底时（竖向 · Android RN Tab）— 屏底固定区抬到 Tab 之上；
   * iOS 系统 Tab 横向侧置不占屏底。
   */
  const bottomTabOnInnerPage =
    showNavBack && tabBarPersistent && (overlayNav || windowHeight >= windowWidth);
  const fixedChromeLift = bottomTabOnInnerPage
    ? egTabBarScrollContentReserveWithSafeArea(insets.bottom) - insets.bottom
    : 0;
  const fixedChromeLayerStyle = [StyleSheet.absoluteFill, { bottom: fixedChromeLift }];
  const chromeScrollPaddingBottom = fixedBottomChrome
    ? fixedBottomChromeReserve + fixedChromeLift
    : 0;
  /** Tab 根 / 显式短页走 layout 闸；其余栈内页默认 `flexGrow:1`（减轻 push 首帧）。 */
  const nativeScrollLayoutGate =
    shortPageScrollLayout ||
    (!showNavBack && nativeScrollPaddingBottom > 0);
  const overlayScrollLayoutGate =
    shortPageScrollLayout ||
    (!showNavBack && overlayScrollPaddingBottom > 0);
  const nativeScrollLayout = useEdsMainScrollLayout({
    layoutActive: nativeScrollLayoutGate,
    paddingTop: nativeScrollPaddingTop,
    paddingBottom: nativeScrollPaddingBottom,
    contentExtentBottom: sceneContentPaddingBottom,
  });
  const overlayScrollLayout = useEdsMainScrollLayout({
    layoutActive: overlayScrollLayoutGate,
    paddingTop: overlayScrollPaddingTop,
    paddingBottom: overlayScrollPaddingBottom,
    contentExtentBottom: sceneContentPaddingBottom,
  });

  const bodyCore = (
    <>
      {subtitle ? (
        <View style={styles.subtitleBlock}>
          <SceneText variant="footnote">{subtitle}</SceneText>
        </View>
      ) : null}
      {children}
    </>
  );

  const body =
    resolvedContentWaveBlocks != null && resolvedContentWaveBlocks > 0 ? (
      <TabContentWaveScope blockCount={resolvedContentWaveBlocks}>
        <TabContentWaveBlock index={0}>{bodyCore}</TabContentWaveBlock>
      </TabContentWaveScope>
    ) : (
      bodyCore
    );

  const nativeScrollPaddingBottomResolved =
    (nativeScrollLayoutGate
      ? nativeScrollLayout.contentContainerExtras.paddingBottom ?? 0
      : nativeScrollPaddingBottom > 0
        ? nativeScrollPaddingBottom
        : 0) + chromeScrollPaddingBottom;

  const lockedScrollProps = bodyScrollEnabled
    ? null
    : {
        scrollEnabled: false,
        bounces: false,
        alwaysBounceVertical: false,
        overScrollMode: 'never' as const,
        showsVerticalScrollIndicator: false,
      };
  const nativeBodyShowsScrollIndicator =
    bodyShowsVerticalScrollIndicator ??
    (nativeScrollLayoutGate
      ? nativeScrollLayout.showsVerticalScrollIndicator
      : true);
  const overlayBodyShowsScrollIndicator =
    bodyShowsVerticalScrollIndicator ??
    (overlayScrollLayoutGate
      ? overlayScrollLayout.showsVerticalScrollIndicator
      : true);

  const contentPadH = contentPaddingHorizontal ?? edsSceneContentInset(spacing);
  /** 原生透明顶栏用系统栏高；overlay 顶栏用 EDS 预留。分段和搜索放在列表滚动区之外。 */
  const pinnedTopGap = overlayNav
    ? overlayScrollPaddingTop
    : nativeHeaderHeight + resolvedNavToContentGap + inviteBannerReserve;
  const pinnedListPaddingBottom = overlayNav
    ? overlayScrollPaddingBottom
    : insets.bottom + (contentPaddingBottom ?? edsSceneContentInset(spacing));
  const pinnedChrome = pinnedHeader ? (
    <View
      style={[
        {
          backgroundColor: pageBg,
          paddingTop: pinnedTopGap,
          paddingHorizontal: contentPadH,
          paddingBottom: edsPx(spacing['spacing-3']),
          zIndex: 2,
        },
        sideInsets,
      ]}
    >
      {pinnedHeader}
    </View>
  ) : null;
  if (pane) {
    const paneBottomReserve = overlayNav
      ? egTabBarScrollContentReserveWithSafeArea(insets.bottom)
      : pane.contentInsets.bottom;
    const paneScroll = (
      <ScrollView
        ref={(node) => onBodyScrollRef?.(node)}
        style={styles.root}
        {...pane.scroll}
        automaticallyAdjustsScrollIndicatorInsets={false}
        scrollIndicatorInsets={{ top: pane.contentInsets.top, bottom: paneBottomReserve }}
        showsVerticalScrollIndicator={bodyShowsVerticalScrollIndicator ?? true}
        keyboardShouldPersistTaps="handled"
        {...lockedScrollProps}
        contentContainerStyle={[
          styles.content,
          fixedBottomChrome ? { gap: 0 } : null,
          {
            flexGrow: 1,
            paddingTop: pane.contentInsets.top + resolvedNavToContentGap + inviteBannerReserve,
            paddingBottom:
              paneBottomReserve +
              (fixedBottomChrome ? 0 : (contentPaddingBottom ?? sceneContentPaddingBottom)) +
              chromeScrollPaddingBottom,
          },
          scrollContentPaddingRight != null ? { paddingRight: scrollContentPaddingRight } : null,
        ]}
      >
        {body}
      </ScrollView>
    );
    if (!fixedBottomChrome && !bodyScrollOverlay) return paneScroll;
    return (
      <View style={styles.root} pointerEvents="box-none" collapsable={false}>
        {paneScroll}
        <View pointerEvents="box-none" style={fixedChromeLayerStyle} collapsable={false}>
          {bodyScrollOverlay}
          {fixedBottomChrome}
        </View>
      </View>
    );
  }

  if (!overlayNav) {
    if (pinnedChrome) {
      return (
        <View style={[styles.root, { backgroundColor: pageBg }]} collapsable={false}>
          {pinnedChrome}
          <ScrollView
            ref={(node) => onBodyScrollRef?.(node)}
            style={[
              nativeNavScrollSurfaceStyle(colors),
              { flex: 1, backgroundColor: pageBg },
              sideInsets,
            ]}
            contentInsetAdjustmentBehavior="never"
            onScroll={onScroll}
            scrollEventThrottle={scrollEventThrottle}
            showsVerticalScrollIndicator={nativeBodyShowsScrollIndicator}
            keyboardShouldPersistTaps="handled"
            {...lockedScrollProps}
            contentContainerStyle={[
              styles.content,
              { paddingTop: 0, gap: 0, flexGrow: 1, paddingBottom: pinnedListPaddingBottom },
            ]}
          >
            {body}
          </ScrollView>
          {fixedBottomChrome ? (
            <View pointerEvents="box-none" style={fixedChromeLayerStyle} collapsable={false}>
              {bodyScrollOverlay}
              {fixedBottomChrome}
            </View>
          ) : null}
        </View>
      );
    }
  if (fixedBottomChrome) {
    return (
      <View style={styles.root} pointerEvents="box-none" collapsable={false}>
        <ScrollView
          ref={(node) => onBodyScrollRef?.(node)}
          style={[
            nativeNavScrollSurfaceStyle(colors),
            { flex: 1, backgroundColor: pageBg },
            sideInsets,
          ]}
          contentInsetAdjustmentBehavior="automatic"
          scrollIndicatorInsets={{ right: 0, left: 0 }}
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}
          onLayout={nativeScrollLayoutGate ? nativeScrollLayout.onViewportLayout : undefined}
          scrollEnabled={nativeScrollLayout.scrollEnabled}
          showsVerticalScrollIndicator={nativeBodyShowsScrollIndicator}
          bounces={nativeScrollLayout.bounces}
          alwaysBounceVertical={nativeScrollLayout.alwaysBounceVertical}
          overScrollMode={nativeScrollLayout.overScrollMode}
          keyboardShouldPersistTaps="handled"
          {...lockedScrollProps}
          contentContainerStyle={[
            styles.content,
            { gap: 0, paddingBottom: 0 },
            nativeScrollLayoutGate
              ? nativeScrollLayout.contentContainerExtras.flexGrow != null
                ? { flexGrow: nativeScrollLayout.contentContainerExtras.flexGrow }
                : null
              : { flexGrow: 1 },
            { paddingTop: nativeScrollPaddingTop },
            { paddingBottom: nativeScrollPaddingBottomResolved },
            scrollContentPaddingRight != null
              ? { paddingRight: scrollContentPaddingRight }
              : null,
          ]}
        >
          {nativeScrollLayoutGate ? (
            <View onLayout={nativeScrollLayout.onContentLayout} collapsable={false}>
              {body}
            </View>
          ) : (
            body
          )}
        </ScrollView>
        <View pointerEvents="box-none" style={fixedChromeLayerStyle} collapsable={false}>
          {bodyScrollOverlay}
          {fixedBottomChrome}
        </View>
      </View>
    );
  }
    /** iOS 26+：ScrollView 须为屏内首子链（对齐 `EgPage` · `useEgNavBarScroll` hidden→soft）。 */
    return (
      <ScrollView
        style={[
          nativeNavScrollSurfaceStyle(colors),
          { flex: 1, backgroundColor: pageBg },
          sideInsets,
        ]}
        contentInsetAdjustmentBehavior="automatic"
        onScroll={onScroll}
        scrollEventThrottle={scrollEventThrottle}
        onLayout={
          nativeScrollLayoutGate
            ? nativeScrollLayout.onViewportLayout
            : undefined
        }
        scrollEnabled={nativeScrollLayout.scrollEnabled}
        showsVerticalScrollIndicator={nativeBodyShowsScrollIndicator}
        bounces={nativeScrollLayout.bounces}
        alwaysBounceVertical={nativeScrollLayout.alwaysBounceVertical}
        overScrollMode={nativeScrollLayout.overScrollMode}
        keyboardShouldPersistTaps="handled"
        {...lockedScrollProps}
        contentContainerStyle={[
          styles.content,
          nativeScrollLayoutGate
            ? nativeScrollLayout.contentContainerExtras.flexGrow != null
              ? { flexGrow: nativeScrollLayout.contentContainerExtras.flexGrow }
              : null
            : { flexGrow: 1 },
          { paddingTop: nativeScrollPaddingTop },
          nativeScrollLayoutGate
            ? nativeScrollLayout.contentContainerExtras.paddingBottom != null
              ? { paddingBottom: nativeScrollLayout.contentContainerExtras.paddingBottom }
              : null
            : nativeScrollPaddingBottom > 0
              ? { paddingBottom: nativeScrollPaddingBottom }
              : null,
        ]}
      >
        {nativeScrollLayoutGate ? (
          <View onLayout={nativeScrollLayout.onContentLayout} collapsable={false}>
            {body}
          </View>
        ) : (
          body
        )}
      </ScrollView>
    );
  }

  const navShellHeight = topReserve;

  return (
    <EdsGlassScreenShell
      style={pageStyle}
      overlay={
        <>
          {pinnedChrome ? (
            <View
              pointerEvents="box-none"
              collapsable={false}
              onLayout={(event) => {
                const next = event.nativeEvent.layout.height;
                setPinnedChromeHeight((prev) => (prev === next ? prev : next));
              }}
              style={styles.pinnedOverlay}
            >
              {pinnedChrome}
            </View>
          ) : null}
          <View
            style={[styles.navOverlayShell, { height: navShellHeight }]}
            collapsable={false}
            pointerEvents="box-none"
          >
          <EgNavBar
            chromeContext="overlay"
            mode={mode}
            title={title}
            showTitle={showNavTitle && !customHeaderTitle}
            background="auto"
            showLeft={showBack}
            left={
              showBack
                ? {
                    kind: 'icon',
                    icon: 'eds-arrow-left-ios',
                    accessibilityLabel: backLabel,
                    onPress: () => {
                      if (navigation.canGoBack()) {
                        navigation.goBack();
                      }
                    },
                  }
                : undefined
            }
            scrollOffset={scrollOffset}
            style={styles.navBackground}
          />
          {customHeaderTitle ? (
            <View
              style={[styles.customTitleRow, { top: insets.top, bottom: 0 }]}
              collapsable={false}
              pointerEvents="box-none"
            >
              {customHeaderTitle()}
            </View>
          ) : null}
          {overlayNavTrailing ? (
            <View
              style={[
                styles.overlayNavTrailing,
                {
                  top: insets.top,
                  bottom: 0,
                  paddingTop: EG_NAV_BAR_PADDING_TOP,
                  paddingBottom: EG_NAV_BAR_PADDING_BOTTOM,
                },
              ]}
              collapsable={false}
              pointerEvents="box-none"
            >
              {overlayNavTrailing}
            </View>
          ) : null}
        </View>
        </>
      }
    >
      {pinnedChrome ? (
        <View style={{ flex: 1, minHeight: 0, backgroundColor: pageBg }} collapsable={false}>
          <ScrollView
            ref={(node) => onBodyScrollRef?.(node)}
            style={[
              overlayNavScrollSurfaceStyle(),
              { flex: 1, backgroundColor: pageBg },
              sideInsets,
            ]}
            nestedScrollEnabled
            onScroll={onScroll}
            scrollEventThrottle={scrollEventThrottle}
            showsVerticalScrollIndicator={overlayBodyShowsScrollIndicator}
            keyboardShouldPersistTaps="handled"
            {...lockedScrollProps}
            contentContainerStyle={[
              styles.content,
              {
                paddingTop: pinnedChromeHeight || pinnedTopGap,
                gap: 0,
                flexGrow: 1,
                paddingBottom:
                  pinnedListPaddingBottom +
                  (fixedBottomChrome ? (contentPaddingBottom ?? 0) + chromeScrollPaddingBottom : 0),
              },
            ]}
          >
            {body}
          </ScrollView>
          {fixedBottomChrome ? (
            <View
              pointerEvents="box-none"
              style={[fixedChromeLayerStyle, { zIndex: 2, elevation: 4 }]}
              collapsable={false}
            >
              {bodyScrollOverlay}
              {fixedBottomChrome}
            </View>
          ) : null}
        </View>
      ) : fixedBottomChrome ? (
        <View style={[styles.root, { minHeight: 0 }]} pointerEvents="box-none" collapsable={false}>
          <ScrollView
            ref={(node) => onBodyScrollRef?.(node)}
            style={[overlayNavScrollSurfaceStyle(), { flex: 1, backgroundColor: pageBg }, sideInsets]}
            nestedScrollEnabled
            scrollIndicatorInsets={{ right: 0, left: 0 }}
            onScroll={onScroll}
            scrollEventThrottle={scrollEventThrottle}
            showsVerticalScrollIndicator={overlayBodyShowsScrollIndicator}
            bounces
            alwaysBounceVertical
            overScrollMode="always"
            keyboardShouldPersistTaps="handled"
            {...lockedScrollProps}
            contentContainerStyle={[
              styles.content,
              { gap: 0, paddingBottom: 0 },
              { flexGrow: 1 },
              { paddingTop: overlayScrollPaddingTop },
              {
                paddingBottom:
                  (overlayScrollPaddingBottom > 0 ? overlayScrollPaddingBottom : 0) +
                  chromeScrollPaddingBottom,
              },
              scrollContentPaddingRight != null
                ? { paddingRight: scrollContentPaddingRight }
                : null,
            ]}
          >
            {body}
          </ScrollView>
          <View pointerEvents="box-none" style={fixedChromeLayerStyle} collapsable={false}>
            {bodyScrollOverlay}
            {fixedBottomChrome}
          </View>
        </View>
      ) : overlayScrollLayoutGate ? (
        <View
          style={{ flex: 1, minHeight: 0 }}
          onLayout={overlayScrollLayout.onViewportLayout}
          collapsable={false}
        >
          <View
            style={[
              { flex: 1, minHeight: 0 },
              overlayScrollLayout.scrollShellInsetStyle,
            ]}
          >
            <ScrollView
              style={[overlayNavScrollSurfaceStyle(), sideInsets]}
              nestedScrollEnabled
              onScroll={onScroll}
              scrollEventThrottle={scrollEventThrottle}
              scrollEnabled={overlayScrollLayout.scrollEnabled}
              showsVerticalScrollIndicator={overlayBodyShowsScrollIndicator}
              bounces={overlayScrollLayout.bounces}
              alwaysBounceVertical={overlayScrollLayout.alwaysBounceVertical}
              overScrollMode={overlayScrollLayout.overScrollMode}
              keyboardShouldPersistTaps="handled"
              {...lockedScrollProps}
              contentContainerStyle={[
                styles.content,
                overlayScrollLayout.contentContainerExtras.flexGrow != null
                  ? { flexGrow: overlayScrollLayout.contentContainerExtras.flexGrow }
                  : null,
                { paddingTop: overlayScrollPaddingTop },
                overlayScrollLayout.contentContainerExtras.paddingBottom != null
                  ? { paddingBottom: overlayScrollLayout.contentContainerExtras.paddingBottom }
                  : null,
              ]}
            >
              <View
                onLayout={overlayScrollLayout.onContentLayout}
                collapsable={false}
              >
                {body}
              </View>
            </ScrollView>
          </View>
        </View>
      ) : (
        <View style={{ flex: 1, minHeight: 0 }}>
          <ScrollView
            style={[overlayNavScrollSurfaceStyle(), sideInsets]}
            nestedScrollEnabled
            onScroll={onScroll}
            scrollEventThrottle={scrollEventThrottle}
            showsVerticalScrollIndicator={overlayBodyShowsScrollIndicator}
            bounces
            alwaysBounceVertical
            overScrollMode="always"
            keyboardShouldPersistTaps="handled"
            {...lockedScrollProps}
            contentContainerStyle={[
              styles.content,
              { flexGrow: 1 },
              { paddingTop: overlayScrollPaddingTop },
              overlayScrollPaddingBottom > 0
                ? { paddingBottom: overlayScrollPaddingBottom }
                : null,
            ]}
          >
            {body}
          </ScrollView>
        </View>
      )}
    </EdsGlassScreenShell>
  );
}