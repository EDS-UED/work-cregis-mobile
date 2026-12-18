/**
 * 用户可见数量/金额 · 去掉小数尾随 0（整数部千分位）。
 * @see `.cursor/rules/work.md` §4.5
 */
export function formatTrimmedAmount(
  amount: number,
  maxFractionDigits = 8,
): string {
  if (!Number.isFinite(amount)) {
    return '0';
  }
  if (amount === 0) {
    return '0';
  }

  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  let raw = abs.toFixed(maxFractionDigits);
  if (raw.includes('.')) {
    raw = raw.replace(/0+$/, '').replace(/\.$/, '');
  }

  const [integerPart, fractionPart] = raw.split('.');
  const groupedInteger = Number(integerPart).toLocaleString('en-US');
  if (fractionPart === undefined) {
    return `${sign}${groupedInteger}`;
  }
  return `${sign}${groupedInteger}.${fractionPart}`;
}

/** 法币 · 先限制最多 2 位小数，再去尾随 0（§4.5）。 */
export function formatTrimmedFiatAmount(amount: number): string {
  return formatTrimmedAmount(amount, 2);
}