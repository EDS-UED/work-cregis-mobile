import type { ReactNode } from 'react';

import {
  EgPageContentRevealRow,
  EgPageContentWaveProvider,
  useEgPageContentWaveOption,
} from '@/eds/page-content-reveal';

type TabContentWaveScopeProps = {
  /**
   * 参与波浪的块数 — 同 `EgPage` `contentWaveBlockCount`。
   * 子块用 {@link TabContentWaveBlock}（= `EgPageContentRevealRow`）。
   */
  blockCount: number;
  /** 与 `EgPage` `contentWave` 同义；默认读 `egContentWave` / `EgPageContentWaveScopeProvider`。 */
  contentWave?: boolean;
  children: ReactNode;
};

/**
 * Tab 根屏内容波浪 — DS `EgPageContentWaveProvider` + `EgPageContentRevealRow`。
 * Tab 切换切回时重播（`blur` · `state.type === 'tab'`）；**不是** EgPage 壳，动效与 EgPage `contentWave` 一致。
 */
export function TabContentWaveScope({
  blockCount,
  contentWave,
  children,
}: TabContentWaveScopeProps) {
  const contentWaveFromOptions = useEgPageContentWaveOption();
  const waveActive = (contentWave ?? contentWaveFromOptions) && blockCount > 0;

  if (!waveActive) {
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

/** = `EgPageContentRevealRow` · Tab 根屏内容块索引从 0 递增。 */
export function TabContentWaveBlock({ index, children }: TabContentWaveBlockProps) {
  return <EgPageContentRevealRow index={index}>{children}</EgPageContentRevealRow>;
}