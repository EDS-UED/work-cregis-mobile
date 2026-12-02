import type { ReactNode } from 'react';

import {
  EgPageContentRevealRow,
  EgPageContentWaveProvider,
} from '@/eds/page-content-reveal';

type TabContentWaveScopeProps = {
  /** 参与波浪的 `TabContentWaveBlock` 数量。 */
  blockCount: number;
  children: ReactNode;
};

/**
 * Tab 根屏内容波浪 · DS `EgPageContentWaveProvider`（`focus` / `transitionStart` · 280ms `withDelay` 后起 linear 行时钟）。
 * 始终 `enabled`（RN 栈读不到 `egContentWave`，勿单用 `useEgPageContentWaveOption` 作闸）。
 */
export function TabContentWaveScope({ blockCount, children }: TabContentWaveScopeProps) {
  if (blockCount < 1) {
    return <>{children}</>;
  }
  return (
    <EgPageContentWaveProvider enabled blockCount={blockCount}>
      {children}
    </EgPageContentWaveProvider>
  );
}

type TabContentWaveBlockProps = {
  index: number;
  children: ReactNode;
};

export function TabContentWaveBlock({ index, children }: TabContentWaveBlockProps) {
  return <EgPageContentRevealRow index={index}>{children}</EgPageContentRevealRow>;
}