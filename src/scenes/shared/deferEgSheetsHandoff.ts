/** 原生浮层呈现 / 卸载未落定时再开下一层，新层会丢失或残留旧层。 */
export const EG_SHEETS_HANDOFF_SETTLE_MS = 500;

export function deferEgSheetsHandoff(next: () => void, delayMs = EG_SHEETS_HANDOFF_SETTLE_MS) {
  const timer = setTimeout(next, delayMs);
  return () => clearTimeout(timer);
}
