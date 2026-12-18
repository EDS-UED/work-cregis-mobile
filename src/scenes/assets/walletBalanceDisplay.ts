import type { WalletAssetItem, WalletSwitcherItem } from '@/store/useAssetsStore';
import { WALLET_MOCK_USD_UNIT_PRICES } from '@/scenes/assets/walletCurrencyMock';
import { formatTrimmedAmount, formatTrimmedFiatAmount } from '@/utils/formatTrimmedAmount';

/** 解析链上/数量展示（如 `12,420.10`）为数值。 */
export function parseWalletAssetBalance(display: string): number {
  const normalized = display.replace(/,/g, '').trim();
  const value = Number.parseFloat(normalized);
  return Number.isFinite(value) ? value : 0;
}

/** Mock 美元单价 × 持仓数量 → USD 数值。 */
export function computeWalletAssetUsdValue(item: Pick<WalletAssetItem, 'symbol' | 'balance'>): number {
  const qty = parseWalletAssetBalance(item.balance);
  const unit = WALLET_MOCK_USD_UNIT_PRICES[item.symbol] ?? 0;
  return qty * unit;
}

/** 钱包币种列表折合 USD 之和。 */
export function sumWalletAssetsUsdValue(assets: readonly WalletAssetItem[]): number {
  return assets.reduce((acc, asset) => acc + computeWalletAssetUsdValue(asset), 0);
}

/** 解析切换卡金额文案（如 `$88,071.6` · 兼容历史 `$ `）为数值。 */
export function parseWalletBalanceDisplay(display: string): number {
  const normalized = display.replace(/^\$\s*/, '').replace(/,/g, '').trim();
  const value = Number.parseFloat(normalized);
  return Number.isFinite(value) ? value : 0;
}

/** 持仓数量 · 去尾零（§4.5）。 */
export function formatWalletAssetQuantityDisplay(
  item: Pick<WalletAssetItem, 'balance'>,
  balanceVisible: boolean,
): string {
  if (!balanceVisible) {
    return '****';
  }
  return formatTrimmedAmount(parseWalletAssetBalance(item.balance));
}

export function formatWalletAssetUsdDisplay(
  item: Pick<WalletAssetItem, 'symbol' | 'balance'>,
  balanceVisible: boolean,
): string {
  if (!balanceVisible) {
    return '****';
  }
  return formatWalletBalanceDisplay(computeWalletAssetUsdValue(item));
}

/**
 * 法币折合（USD）· `$` 紧贴数字（无空格）· 最多 2 位小数再去尾零（§4.5）。
 * 与 DS {@link EgDataListAmount} Showcase 示例 `$0` 一致。
 */
export function formatWalletBalanceDisplay(amount: number): string {
  return `$${formatTrimmedFiatAmount(amount)}`;
}

/** 切换钱包列表金额相加 → 总资产展示。 */
export function sumWalletBalancesDisplay(wallets: readonly WalletSwitcherItem[]): string {
  const sum = wallets.reduce(
    (acc, wallet) => acc + parseWalletBalanceDisplay(wallet.balanceDisplay),
    0,
  );
  return formatWalletBalanceDisplay(sum);
}