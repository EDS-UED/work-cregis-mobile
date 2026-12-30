const CJK_PATTERN = /[\u3400-\u9fff\uf900-\ufaff]/;
const TRX_PATTERN = /^T[1-9A-HJ-NP-Za-km-z]{33}$/;
const EVM_PATTERN = /^0x[0-9a-fA-F]{40}$/;
const BTC_PATTERN = /^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,}$/i;
const SOL_PATTERN = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

/** 能看出是常见链上地址外形。 */
export function addressMatchesKnownShape(value: string): boolean {
  return (
    EVM_PATTERN.test(value) ||
    TRX_PATTERN.test(value) ||
    BTC_PATTERN.test(value) ||
    SOL_PATTERN.test(value)
  );
}

/** 编辑地址时，地址与当前币种明显不符则视为不正确。 */
export function addressLooksValid(currency: string, network: string, address: string): boolean {
  const value = address.trim();
  if (value.length < 8 || value.includes('...')) return false;
  if (CJK_PATTERN.test(value)) return false;
  const chain = `${currency} ${network}`.toUpperCase();
  if (chain.includes('TRON') || /\bTRX\b/.test(chain) || chain.includes('TRC')) {
    return TRX_PATTERN.test(value);
  }
  if (
    chain.includes('ETH') ||
    chain.includes('BNB') ||
    chain.includes('BSC') ||
    chain.includes('MATIC') ||
    chain.includes('POLYGON') ||
    chain.includes('ERC')
  ) {
    return EVM_PATTERN.test(value);
  }
  if (chain.includes('BTC') || chain.includes('BITCOIN')) {
    return BTC_PATTERN.test(value);
  }
  if (chain.includes('SOL')) {
    return SOL_PATTERN.test(value);
  }
  return addressMatchesKnownShape(value);
}
