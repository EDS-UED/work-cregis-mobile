export type AddressTokenChoice = {
  id: string;
  symbol: string;
  subtitle: string;
  cryptoSymbol: string | null;
  multichain: boolean;
};

/** 添加地址 · 选择币种。顺序与参考稿一致。无库内图标的币种不手绘。 */
export const ADDRESS_TOKEN_CHOICES: AddressTokenChoice[] = [
  { id: 'trx', symbol: 'TRX', subtitle: 'TRX', cryptoSymbol: 'eds-trx-tron', multichain: true },
  { id: 'btc', symbol: 'BTC', subtitle: 'Bitcoin', cryptoSymbol: 'eds-btc-bitcoin', multichain: false },
  { id: 'usdt', symbol: 'USDT', subtitle: 'USDT', cryptoSymbol: 'eds-usdt-tether usd', multichain: true },
  { id: 'usdc', symbol: 'USDC', subtitle: 'USDC', cryptoSymbol: 'eds-usdc-usdcoin', multichain: true },
  { id: 'eve', symbol: 'EVE', subtitle: 'eve', cryptoSymbol: null, multichain: false },
  { id: 'eth', symbol: 'ETH', subtitle: 'Ethereum', cryptoSymbol: 'eds-eth-ethereum', multichain: true },
  {
    id: 'tbnb',
    symbol: 'TBNB',
    subtitle: 'BNB Smart Chain Testnet',
    cryptoSymbol: 'eds-bnb-binance coin',
    multichain: false,
  },
  { id: 'mars', symbol: 'MARS', subtitle: 'MARS', cryptoSymbol: null, multichain: false },
  { id: 'matic', symbol: 'MATIC', subtitle: 'MATIC', cryptoSymbol: 'eds-pol-polygon', multichain: false },
];
