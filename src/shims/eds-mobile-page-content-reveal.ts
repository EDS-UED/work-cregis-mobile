import type { ReactNode } from 'react';

/**
 * 当前 EDS dist 还没有 `contentRevealWaveMotion` / `EgPageContentWave*`。
 * main 已接上 Tab 内容波浪，这里先原样渲染子节点，避免 Metro 找不到模块。
 * 说「同步」拉到含该模块的 dist 后，改回从 `@eds/internal` 再导出。
 */
export const EG_PAGE_CONTENT_WAVE_OPTION = 'egContentWave';

type WaveProviderProps = {
  children?: ReactNode;
  enabled?: boolean;
  blockCount?: number;
};

type RevealRowProps = {
  children?: ReactNode;
  index?: number;
};

export function EgPageContentWaveProvider({ children }: WaveProviderProps) {
  return children ?? null;
}

export function EgPageContentWaveScopeProvider({ children }: WaveProviderProps) {
  return children ?? null;
}

export function EgPageContentRevealRow({ children }: RevealRowProps) {
  return children ?? null;
}

export function useEgPageContentWaveOption(): boolean {
  return false;
}

export function useEgPageContentRevealClock(): number {
  return 0;
}

export function contentRevealTotalMs(): number {
  return 0;
}
