import type { InspectCodeSection, InspectFiber } from '@/dev/shell-debug/inspect/inspectTypes';

/**
 * CSS 代码扩展预留。
 * 当前 Mobile Dev 只输出 RN 真实参数；后续若要出 CSS，只在这里接入，
 * 不得把 RN StyleSheet 伪装成 CSS。
 */
export function buildRnInspectCssCode(_input: {
  fiber: InspectFiber | null;
  hostProps: Record<string, unknown>;
  flattenedStyle: Record<string, unknown>;
}): InspectCodeSection | null {
  void _input;
  return null;
}
