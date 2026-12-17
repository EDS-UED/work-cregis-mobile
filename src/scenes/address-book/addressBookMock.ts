export type AddressBookList = 'whitelist' | 'blacklist';

export type AddressBookEntry = {
  id: string;
  list: AddressBookList;
  currency: string;
  network: string;
  address: string;
  account: string;
};

/** 白名单行与参考稿一致。黑名单页签暂无条目。 */
export const ADDRESS_BOOK: AddressBookEntry[] = [
  {
    id: 'wl-1',
    list: 'whitelist',
    currency: 'USDT',
    network: 'TRON#Shasta',
    address: 'TLQkmi78s4JJEfMMxGdqGikFPNCAqPcL1P',
    account: 'Tony',
  },
  {
    id: 'wl-2',
    list: 'whitelist',
    currency: 'USDT',
    network: 'TRON',
    address: 'TTK4v8cZu71pZMDYgLpj4yTYKaYicqnjGG',
    account: 'My Team Account',
  },
  {
    id: 'wl-3',
    list: 'whitelist',
    currency: 'SOL',
    network: 'Solana#Test',
    address: 'AYA1tTfJjJcGHkPSabYpNUgz4rrWmbbHxLcML4iAw...',
    account: 'Team Jojo',
  },
  {
    id: 'wl-4',
    list: 'whitelist',
    currency: 'USDT',
    network: 'TRON#Shasta',
    address: 'TSpUZ3HiteGMms687LQqFo4qqXWJfq78J9c',
    account: 'Eric & Kit 多簽錢包',
  },
  {
    id: 'wl-5',
    list: 'whitelist',
    currency: 'USDT',
    network: 'TRON#Shasta',
    address: 'TH7yNczezh4hPSBFMoCz9EDGCDu4ywzhaT',
    account: 'Account',
  },
  {
    id: 'wl-6',
    list: 'whitelist',
    currency: 'USDT',
    network: 'TRON#Shasta',
    address: 'TAdqjejTDqBoQrmVJGycuUXSKLPYk5YHED',
    account: 'Testing Team Jo',
  },
  {
    id: 'wl-7',
    list: 'whitelist',
    currency: 'USDT',
    network: 'TRON#Shasta',
    address: 'TKy96T5pW21uFXjd4GnvFgWEZq5XFZnbTA',
    account: 'Jojo TRX',
  },
];

export type AddressBookTokenOption = {
  symbol: string;
  cryptoSymbol: string;
  /** 参考稿带 Multichain 标签。多于一条网络时才进入链子列表。 */
  multichain: boolean;
};

/** 筛选里的 Token 子列表，顺序与参考稿一致。图标均为库内 crypto symbol。 */
export const ADDRESS_BOOK_TOKEN_OPTIONS: AddressBookTokenOption[] = [
  { symbol: 'BTC', cryptoSymbol: 'eds-btc-bitcoin', multichain: false },
  { symbol: 'TRX', cryptoSymbol: 'eds-trx-tron', multichain: false },
  { symbol: 'USDT', cryptoSymbol: 'eds-usdt-tether usd', multichain: true },
  { symbol: 'USDC', cryptoSymbol: 'eds-usdc-usdcoin', multichain: true },
  { symbol: 'ETH', cryptoSymbol: 'eds-eth-ethereum', multichain: true },
  { symbol: 'UNI', cryptoSymbol: 'eds-uni-uniswap', multichain: true },
  { symbol: 'LINK', cryptoSymbol: 'eds-link-chainlink', multichain: true },
  { symbol: 'SHIB', cryptoSymbol: 'eds-shib-shiba inu', multichain: true },
  { symbol: 'MANA', cryptoSymbol: 'eds-mana-decentraland', multichain: false },
  { symbol: 'ENS', cryptoSymbol: 'eds-ens-ethereum name service', multichain: false },
  { symbol: 'BBTC', cryptoSymbol: 'eds-bttc-binance wrapped btc', multichain: false },
  { symbol: 'POL', cryptoSymbol: 'eds-pol-polygon', multichain: true },
  { symbol: 'cbBTC', cryptoSymbol: 'eds-cbbtc-coinbase wrapped btc', multichain: true },
  { symbol: 'DAI', cryptoSymbol: 'eds-dai-multi collateral dai', multichain: true },
  { symbol: 'SOL', cryptoSymbol: 'eds-sol-solana', multichain: false },
];

export function addressBookNetworksForToken(symbol: string): string[] {
  return [
    ...new Set(
      ADDRESS_BOOK.filter((entry) => entry.currency === symbol).map((entry) => entry.network),
    ),
  ];
}
