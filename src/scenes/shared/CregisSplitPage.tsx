import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Dimensions, View, type LayoutChangeEvent } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import {
  EG_SPLIT_PAGE_EXPANDED_MIN_WIDTH,
  EgSplitPage,
  type EgSplitPageLayout,
  type EgSplitPageNavBar,
  type EgSplitPageNavBarAction,
  type EgSplitPagePane,
  type EgSplitPageResolvedLayout,
} from '@/eds/split-page';
import { useEdsTheme } from '@/hooks/useEdsTheme';

type CregisSplitPrimaryPaneValue = {
  /** 主视图「返回」— 回到列表默认选中项（并排时 Stack 不出栈）。 */
  close: () => void;
};

const CregisSplitPrimaryPaneContext = createContext<CregisSplitPrimaryPaneValue | null>(null);

/** 当前是否渲染在并排主视图内（列表页同屏的详情栏）。 */
export function useIsCregisSplitPrimaryPane(): boolean {
  return useContext(CregisSplitPrimaryPaneContext) != null;
}

/** 栏顶栏操作（与 `EgNavBar` 同源 · 图标 / 文字玻璃钮）。 */
export type CregisNavAction = EgSplitPageNavBarAction;

type CregisSplitNavBarRegistry = (pane: EgSplitPagePane, navBar: EgSplitPageNavBar | null) => void;

const CregisSplitNavBarContext = createContext<CregisSplitNavBarRegistry | null>(null);

/** 栏内页面上报本栏顶栏 → `EgSplitPage` 统一绘制；栏外为 null。 */
export function useCregisSplitNavBarRegistry(): CregisSplitNavBarRegistry | null {
  return useContext(CregisSplitNavBarContext);
}

/** 详情页「完成 / 返回」— 并排主视图内重置选中，否则 Stack `goBack`。 */
export function useSceneBack() {
  const navigation = useNavigation();
  const pane = useContext(CregisSplitPrimaryPaneContext);
  return useCallback(() => {
    if (pane) {
      pane.close();
      return;
    }
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation, pane]);
}

/** 避免 Duo / 折叠屏在断点附近抖布局 — 迟滞锁分列/单列。 */
const SPLIT_LAYOUT_ENTER_WIDTH = EG_SPLIT_PAGE_EXPANDED_MIN_WIDTH;
const SPLIT_LAYOUT_EXIT_WIDTH = EG_SPLIT_PAGE_EXPANDED_MIN_WIDTH - 48;

function isWideEnoughForSplit(layout: EgSplitPageResolvedLayout): boolean {
  if (layout.containerWidth < SPLIT_LAYOUT_ENTER_WIDTH) return false;
  return (
    layout.containerWidth > layout.containerHeight ||
    layout.containerWidth >= SPLIT_LAYOUT_ENTER_WIDTH
  );
}

type SplitLayoutLock = 'single' | 'split';

/** 各分栏页共用同一窗口 — 记住上次判定，重挂载 / 新页首帧即为正确布局，免单列探测 → 分栏换树。 */
let lastSplitLayoutLock: SplitLayoutLock | null = null;

function initialSplitLayoutLock(): SplitLayoutLock {
  if (lastSplitLayoutLock) return lastSplitLayoutLock;
  return Dimensions.get('window').width >= SPLIT_LAYOUT_ENTER_WIDTH ? 'split' : 'single';
}

function isSplitLayoutMode(mode: EgSplitPageResolvedLayout['mode']): boolean {
  return mode === 'split' || mode === 'overlay';
}

export type CregisSplitPageState<T> = {
  isSplit: boolean;
  selection: T;
  /** 并排 → 刷新主视图；单列 → 执行 `push`（保留原 Stack 转场与返回）。 */
  open: (next: T, push: () => void) => void;
  reset: () => void;
  onLayoutResolved: (layout: EgSplitPageResolvedLayout) => void;
};

export function useCregisSplitPage<T>(initialSelection: T): CregisSplitPageState<T> {
  const [layoutLock, setLayoutLock] = useState<SplitLayoutLock>(initialSplitLayoutLock);
  const [selection, setSelection] = useState<T>(initialSelection);
  const layoutLockRef = useRef(layoutLock);
  layoutLockRef.current = layoutLock;
  const isSplit = layoutLock === 'split';

  const onLayoutResolved = useCallback((layout: EgSplitPageResolvedLayout) => {
    const { containerWidth: w } = layout;
    const prev = layoutLockRef.current;
    let next: SplitLayoutLock = prev;
    if (prev === 'single') {
      if (isWideEnoughForSplit(layout)) {
        next = 'split';
      }
    } else if (w < SPLIT_LAYOUT_EXIT_WIDTH) {
      next = 'single';
    }
    lastSplitLayoutLock = next;
    if (next === prev) return;
    layoutLockRef.current = next;
    setLayoutLock(next);
  }, []);

  const open = useCallback(
    (next: T, push: () => void) => {
      if (isSplit) {
        setSelection(next);
        return;
      }
      push();
    },
    [isSplit],
  );

  const reset = useCallback(() => setSelection(initialSelection), [initialSelection]);

  return { isSplit, selection, open, reset, onLayoutResolved };
}

type CregisSplitPageProps<T> = {
  state: CregisSplitPageState<T>;
  /** 列表（辅视图）— 原 Scene 正文，单列时即整页。 */
  auxiliary: ReactNode;
  /** 详情（主视图）— 仅并排时挂载。 */
  renderPrimary: (selection: T) => ReactNode;
};

function reportSplitProbeLayout(
  onLayoutResolved: (layout: EgSplitPageResolvedLayout) => void,
  event: LayoutChangeEvent,
) {
  const { width, height } = event.nativeEvent.layout;
  if (width <= 0 || height <= 0) return;
  const emptyInsets = { top: 0, bottom: 0, left: 0, right: 0 };
  const fullPane = {
    width,
    height,
    contentWidth: width,
    contentHeight: height,
    appliedInsets: emptyInsets,
    contentInsets: emptyInsets,
  };
  onLayoutResolved({
    mode: 'single',
    rail: null,
    axis: 'horizontal',
    posture: 'flat',
    containerWidth: width,
    containerHeight: height,
    centerGap: 0,
    auxiliary: fullPane,
    primary: { ...fullPane, width: 0, contentWidth: 0 },
    overlay: null,
  });
}

type PaneNavBars = Record<EgSplitPagePane, EgSplitPageNavBar | null>;

/**
 * 列表 + 详情分栏壳 · `EgSplitPage`。
 * 竖屏锁定下 iPad 亦可并排（`requireLandscape={false}`）；iPhone 宽 < 840 恒单列。
 * 单列时不挂载 DS 分栏壳（避免容器 w>h 时侧 control rail + 全屏背景与根 Tab 冲突）。
 * 并排时两栏顶栏由 `EgSplitPage` 固定在栏顶、各绑本栏滚动（栏内 `SceneScaffold` 上报并隐藏 Stack 系统栏）；
 * 横向时贴边栏图标操作移入侧边工具栏。
 */
export function CregisSplitPage<T>({
  state,
  auxiliary,
  renderPrimary,
}: CregisSplitPageProps<T>) {
  const { mode } = useEdsTheme();
  const { reset, selection, isSplit, onLayoutResolved } = state;
  const paneValue = useMemo<CregisSplitPrimaryPaneValue>(() => ({ close: reset }), [reset]);
  const lockedLayout: EgSplitPageLayout = 'split';
  const onProbeLayout = useCallback(
    (event: LayoutChangeEvent) => reportSplitProbeLayout(onLayoutResolved, event),
    [onLayoutResolved],
  );
  const [navBars, setNavBars] = useState<PaneNavBars>({ auxiliary: null, primary: null });
  const registerNavBar = useCallback<CregisSplitNavBarRegistry>((pane, navBar) => {
    setNavBars((prev) => (prev[pane] === navBar ? prev : { ...prev, [pane]: navBar }));
  }, []);
  if (!isSplit) {
    return (
      <View style={{ flex: 1 }} onLayout={onProbeLayout}>
        {auxiliary}
      </View>
    );
  }

  return (
    <CregisSplitNavBarContext.Provider value={registerNavBar}>
      <EgSplitPage
        mode={mode}
        layout={lockedLayout}
        requireLandscape={false}
        keepInactivePaneMounted={false}
        onLayoutResolved={onLayoutResolved}
        auxiliaryNavBar={navBars.auxiliary}
        primaryNavBar={navBars.primary}
        auxiliary={auxiliary}
        primary={(pane) =>
          isSplitLayoutMode(pane.mode) ? (
            <CregisSplitPrimaryPaneContext.Provider value={paneValue}>
              {renderPrimary(selection)}
            </CregisSplitPrimaryPaneContext.Provider>
          ) : null
        }
      />
    </CregisSplitNavBarContext.Provider>
  );
}
