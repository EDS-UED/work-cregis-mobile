import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { View } from 'react-native';

import { useEgSheets } from '@/eds/sheets';

export type MinerFeeSheetStackTop = 'main' | 'address' | 'custom' | 'tron-info';

export type MinerFeeSheetStackNav = {
  openAddress: () => void;
  openCustom: () => void;
  openTronInfo: () => void;
};

type StackPage = {
  title: string;
  render: (nav: MinerFeeSheetStackNav) => ReactNode;
};

type StackHostProps = {
  sheetVisible: boolean;
  onPushStack: (top: MinerFeeSheetStackTop) => void;
  onStackDepthChange: (depth: number) => void;
  sheetBodyPadTop: number;
  pagePad: (child: ReactNode) => ReactNode;
  renderRoot: (nav: MinerFeeSheetStackNav) => ReactNode;
  pages: {
    address?: StackPage;
    custom?: StackPage;
    tronInfo?: StackPage;
  };
  onBindNavigation?: (nav: { popPage: () => void }) => void;
};

/**
 * EgSheets 内容插槽 · 壳内 `pushPage` 栈。
 * 推入页由系统栈另挂，不在本组件子树里，导航用回调传入，不用 Context。
 * 栈记录放在父级：iOS 26+ 推页时 Host 可能重挂，组件内 ref 会丢。
 */
export function HomeTodoMinerFeeSheetStackHost({
  sheetVisible,
  onPushStack,
  onStackDepthChange,
  sheetBodyPadTop,
  pagePad,
  renderRoot,
  pages,
  onBindNavigation,
}: StackHostProps) {
  const { pushPage, popPage, stackDepth } = useEgSheets();
  const navRef = useRef<MinerFeeSheetStackNav | null>(null);

  useEffect(() => {
    onBindNavigation?.({
      popPage: () => {
        popPage();
      },
    });
  }, [onBindNavigation, popPage]);

  useEffect(() => {
    if (!sheetVisible) {
      onStackDepthChange(0);
      return;
    }
    onStackDepthChange(stackDepth);
  }, [onStackDepthChange, sheetVisible, stackDepth]);

  const pushStackPage = useCallback(
    (top: MinerFeeSheetStackTop, key: string, page: StackPage | undefined) => {
      const nav = navRef.current;
      if (!page || !nav) {
        return;
      }
      onPushStack(top);
      pushPage({
        key,
        title: page.title,
        children: pagePad(page.render(nav)),
      });
    },
    [onPushStack, pagePad, pushPage],
  );

  const openAddress = useCallback(() => {
    pushStackPage('address', 'miner-fee-address', pages.address);
  }, [pages.address, pushStackPage]);

  const openCustom = useCallback(() => {
    pushStackPage('custom', 'miner-fee-custom', pages.custom);
  }, [pages.custom, pushStackPage]);

  const openTronInfo = useCallback(() => {
    pushStackPage('tron-info', 'miner-fee-tron-info', pages.tronInfo);
  }, [pages.tronInfo, pushStackPage]);

  const navValue = useMemo<MinerFeeSheetStackNav>(
    () => ({ openAddress, openCustom, openTronInfo }),
    [openAddress, openCustom, openTronInfo],
  );
  navRef.current = navValue;

  return (
    <View style={{ alignSelf: 'stretch', paddingTop: sheetBodyPadTop }}>{renderRoot(navValue)}</View>
  );
}
