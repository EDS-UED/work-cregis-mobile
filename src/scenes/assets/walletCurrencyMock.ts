import { HOME_TODO_MOCK_CURRENCIES_FIRST_10 } from '@/store/useHomeStore';
import type { WalletAssetItem } from '@/store/useAssetsStore';
import { walletAssetNetworkTagAt } from '@/scenes/assets/walletAssetNetwork';

/** Mock 全名 · 与 EDS crypto 资产一致。 */
export const WALLET_CURRENCY_FULL_NAMES: Record<string, string> = {
  HYPE: 'Hyperliquid',
  TON: 'TON',
  ZEC: 'Zcash',
  USDT: 'Tether USD',
  AAVE: 'Aave',
  MNT: 'Mantle',
  GBG: 'Bitget Token',
  '1INCH': '1inch Network',
  DEEP: 'DeepBook Protocol',
  AVAX: 'Avalanche',
};

/** Mock USD 单价（仅展示折合，非行情）。 */
export const WALLET_MOCK_USD_UNIT_PRICES: Record<string, number> = {
  HYPE: 0.52,
  TON: 0.31,
  ZEC: 48,
  USDT: 1,
  AAVE: 142,
  MNT: 0.55,
  GBG: 0.012,
  '1INCH': 0.28,
  DEEP: 0.095,
  AVAX: 26,
};

/** 钱包 1（`w_primary`）· §4.3 子集（含 USDT · 无 MNT）见 work.md §4.3.2。 */
export const WALLET_W_PRIMARY_MOCK_SYMBOLS = [
  'HYPE',
  'TON',
  'ZEC',
  'USDT',
  'AAVE',
] as const;

export const WALLET_W_PRIMARY_MOCK_BALANCES: readonly number[] = [
  42.1, 0, 0, 92104.35, 0.03,
];

/** 钱包 2（`w_sui`）· §4.3 序全 10 档持仓。 */
export const WALLET_W_SUI_MOCK_BALANCES: readonly number[] = [
  0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01,
];

function assetRow(
  symbol: string,
  homeOrderIndex: number,
  balance: string,
): WalletAssetItem {
  return {
    symbol,
    name: WALLET_CURRENCY_FULL_NAMES[symbol] ?? symbol,
    balance,
    networkTag: walletAssetNetworkTagAt(homeOrderIndex, symbol),
  };
}

function homeIndexForSymbol(symbol: string): number {
  const index = (HOME_TODO_MOCK_CURRENCIES_FIRST_10 as readonly string[]).indexOf(
    symbol,
  );
  return index >= 0 ? index : 0;
}

function balanceStorageString(amount: number): string {
  return String(amount);
}

function buildWalletMockAssetsFromSymbolBalances(
  symbols: readonly string[],
  balances: readonly number[],
): WalletAssetItem[] {
  return symbols.map((symbol, index) => {
    const amount = balances[index] ?? 0;
    return assetRow(symbol, homeIndexForSymbol(symbol), balanceStorageString(amount));
  });
}

function buildWalletMockAssetsFromBalances(balances: readonly number[]): WalletAssetItem[] {
  const symbols = HOME_TODO_MOCK_CURRENCIES_FIRST_10.slice(0, balances.length);
  return buildWalletMockAssetsFromSymbolBalances(symbols, balances);
}

/** 钱包 1 默认资产列表 · `buildWalletMockAssetsForWallet('w_primary')` 同源。 */
export function buildWalletMockAssets(): WalletAssetItem[] {
  return buildWalletMockAssetsForWallet('w_primary');
}

/** 各钱包 Mock 币种 · 与 `WalletSwitcherItem.previewCurrencies` 对应。 */
export function buildWalletMockAssetsForWallet(walletId: string): WalletAssetItem[] {
  if (walletId === 'w_primary') {
    return buildWalletMockAssetsFromSymbolBalances(
      WALLET_W_PRIMARY_MOCK_SYMBOLS,
      WALLET_W_PRIMARY_MOCK_BALANCES,
    );
  }
  if (walletId === 'w_sui') {
    return buildWalletMockAssetsFromBalances(WALLET_W_SUI_MOCK_BALANCES);
  }
  if (walletId === 'w_test') {
    return ['DEEP', 'AVAX', 'GBG'].map((symbol) =>
      assetRow(
        symbol,
        homeIndexForSymbol(symbol),
        symbol === 'DEEP' ? '1,100.00' : symbol === 'AVAX' ? '1,120.77' : '1,000.00',
      ),
    );
  }
  return buildWalletMockAssets();
}