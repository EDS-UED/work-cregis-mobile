import { create } from 'zustand';

import { buildWalletMockAssetsForWallet } from '@/scenes/assets/walletCurrencyMock';
import {
  formatWalletBalanceDisplay,
  sumWalletAssetsUsdValue,
} from '@/scenes/assets/walletBalanceDisplay';
import type { WalletAssetNetworkTag } from '@/scenes/assets/walletAssetNetwork';

export type WalletSigKind = 'multisig' | 'singlesig';

export type WalletSwitcherItem = {
  id: string;
  name: string;
  sigKind: WalletSigKind;
  shardSynced: boolean;
  balanceDisplay: string;
  previewCurrencies: string[];
  overflowCount?: number;
};

export type WalletAssetItem = {
  symbol: string;
  name: string;
  balance: string;
  networkTag: WalletAssetNetworkTag;
};

type AssetsState = {
  wallets: WalletSwitcherItem[];
  activeWalletId: string;
  walletName: string;
  balanceVisible: boolean;
  assets: WalletAssetItem[];
  setActiveWallet: (walletId: string) => void;
  toggleBalanceVisible: () => void;
  refreshMockAssets: () => void;
};

function walletSwitcherSeedRow(
  row: Omit<WalletSwitcherItem, 'balanceDisplay'>,
): WalletSwitcherItem {
  const assets = buildWalletMockAssetsForWallet(row.id);
  return {
    ...row,
    balanceDisplay: formatWalletBalanceDisplay(sumWalletAssetsUsdValue(assets)),
  };
}

const WALLET_SWITCHER_SEED: WalletSwitcherItem[] = [
  walletSwitcherSeedRow({
    id: 'w_primary',
    name: 'Pixel Studio Pr.',
    sigKind: 'multisig',
    shardSynced: true,
    previewCurrencies: ['HYPE', 'TON', 'ZEC', 'USDT'],
  }),
  walletSwitcherSeedRow({
    id: 'w_sui',
    name: 'Northwind Treasury',
    sigKind: 'multisig',
    shardSynced: true,
    previewCurrencies: ['HYPE', 'TON', 'ZEC', 'USDT'],
    overflowCount: 6,
  }),
  walletSwitcherSeedRow({
    id: 'w_test',
    name: 'Test',
    sigKind: 'singlesig',
    shardSynced: false,
    previewCurrencies: ['DEEP', 'AVAX', 'GBG'],
  }),
];

const DEFAULT_WALLET_ID = WALLET_SWITCHER_SEED[0]!.id;

function walletNameFor(id: string): string {
  return WALLET_SWITCHER_SEED.find((w) => w.id === id)?.name ?? WALLET_SWITCHER_SEED[0]!.name;
}

const assetsSnapshot = () => {
  const wallets = WALLET_SWITCHER_SEED;
  return {
    wallets,
    activeWalletId: DEFAULT_WALLET_ID,
    walletName: walletNameFor(DEFAULT_WALLET_ID),
    balanceVisible: true,
    assets: buildWalletMockAssetsForWallet(DEFAULT_WALLET_ID),
  };
};

export const useAssetsStore = create<AssetsState>((set, get) => ({
  ...assetsSnapshot(),
  setActiveWallet: (walletId) => {
    const wallet = get().wallets.find((w) => w.id === walletId);
    if (!wallet) return;
    set({
      activeWalletId: walletId,
      walletName: wallet.name,
      assets: buildWalletMockAssetsForWallet(walletId),
    });
  },
  toggleBalanceVisible: () =>
    set((state) => ({ balanceVisible: !state.balanceVisible })),
  refreshMockAssets: () => set(assetsSnapshot()),
}));