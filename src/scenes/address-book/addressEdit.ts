/** 编辑地址时，地址与当前币种明显不符则视为不正确。 */
export function addressLooksValid(currency: string, network: string, address: string): boolean {
  const value = address.trim();
  if (value.length < 8 || value.includes('...')) return false;
  const chain = `${currency} ${network}`.toUpperCase();
  if (chain.includes('TRON') || /\bTRX\b/.test(chain) || chain.includes('TRC')) {
    return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(value);
  }
  if (
    chain.includes('ETH') ||
    chain.includes('BNB') ||
    chain.includes('BSC') ||
    chain.includes('MATIC') ||
    chain.includes('POLYGON') ||
    chain.includes('ERC')
  ) {
    return /^0x[0-9a-fA-F]{40}$/.test(value);
  }
  if (chain.includes('BTC') || chain.includes('BITCOIN')) {
    return /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,}$/i.test(value);
  }
  if (chain.includes('SOL')) {
    return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(value);
  }
  return true;
}
