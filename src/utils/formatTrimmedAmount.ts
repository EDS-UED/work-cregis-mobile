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

function parseDisplayAmount(value: string): number | null {
  const amount = Number(value.replace(/,/g, '').trim());
  return Number.isFinite(amount) ? amount : null;
}

/** Mock / 列表金额串 · 只去小数尾随 0，保留原有效位。无法解析时原样返回。 */
export function formatDisplayCryptoAmount(value: string): string {
  const trimmed = value.trim();
  const negative = trimmed.startsWith('-');
  const raw = (negative ? trimmed.slice(1) : trimmed).replace(/,/g, '');
  if (!/^\d+(\.\d+)?$/.test(raw)) {
    return value;
  }
  const [integerPart, fractionPart] = raw.split('.');
  const groupedInteger = Number(integerPart).toLocaleString('en-US');
  const sign = negative ? '-' : '';
  if (fractionPart == null) {
    return `${sign}${groupedInteger}`;
  }
  const stripped = fractionPart.replace(/0+$/, '');
  return stripped.length > 0 ? `${sign}${groupedInteger}.${stripped}` : `${sign}${groupedInteger}`;
}

/** Mock / 详情法币串 · 最多 2 位后再去尾随 0。无法解析时原样返回。 */
export function formatDisplayFiatAmount(value: string): string {
  const amount = parseDisplayAmount(value);
  return amount == null ? value : formatTrimmedFiatAmount(amount);
}

const AMOUNT_IN_TEXT =
  /(?<![\d.])([+-]?)((?:\d{1,3}(?:,\d{3})+)|\d+)\.(\d+)(?![\d.])/g;

/** 正文里的金额小数去掉尾随 0，保留原有效位。 */
export function formatDisplayAmountsInText(value: string): string {
  return value.replace(AMOUNT_IN_TEXT, (_match, sign: string, integer: string, fraction: string) => {
    return `${sign}${formatDisplayCryptoAmount(`${integer}.${fraction}`)}`;
  });
}