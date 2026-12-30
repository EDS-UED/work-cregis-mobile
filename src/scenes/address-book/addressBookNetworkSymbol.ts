/** 链名 → EDS crypto symbol。测试网沿用主网图标。 */
const NETWORK_TO_EDS_CRYPTO_SYMBOL: Record<string, string> = {
  TRON: 'eds-trx-tron',
  'TRON#Shasta': 'eds-trx-tron',
  Ethereum: 'eds-eth-ethereum',
  Solana: 'eds-sol-solana',
  'Solana#Test': 'eds-sol-solana',
  'BNB-BSC': 'eds-bnb-binance coin',
  'BNB-BSC#Testnet': 'eds-bnb-binance coin',
  opBNB: 'eds-bnb-binance coin',
  Polygon: 'eds-pol-polygon',
  Base: 'Base',
  Optimism: 'eds-op-optimism',
  'Arbitrum One': 'eds-arb-arbitrum',
  'Avalanche-C': 'eds-avax-avalanche',
  TON: 'eds-ton-toncoin',
};

export function edsCryptoSymbolForNetwork(network: string): string | null {
  const key = network.trim();
  return NETWORK_TO_EDS_CRYPTO_SYMBOL[key] ?? null;
}
