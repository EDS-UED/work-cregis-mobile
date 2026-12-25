/** 本地 / 联调 · 交易密码口令（对齐 Showcase `verify-demo` · 六位 `111111`）。 */
export const CREGIS_MOCK_TRADE_PASSWORD = '111111';

export function isCregisMockTradePassword(value: string): boolean {
  return value === CREGIS_MOCK_TRADE_PASSWORD;
}