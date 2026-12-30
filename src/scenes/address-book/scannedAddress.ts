import { addressLooksValid, addressMatchesKnownShape } from '@/scenes/address-book/addressEdit';

function extractQrAddress(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as { address?: unknown };
      if (typeof parsed.address === 'string') return parsed.address.trim();
    } catch {
      /* 不是 JSON 地址载荷 */
    }
  }
  const withoutScheme = trimmed.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:/, '');
  const beforeQuery = withoutScheme.split('?')[0] ?? '';
  try {
    return decodeURIComponent(beforeQuery).trim();
  } catch {
    return beforeQuery.trim();
  }
}

function queryAddress(raw: string): string {
  const queryIndex = raw.indexOf('?');
  if (queryIndex < 0) return '';
  const params = new URLSearchParams(raw.slice(queryIndex + 1));
  return (params.get('address') ?? params.get('to') ?? '').trim();
}

/** 从二维码文本取出地址。币种规则不符，或看不出是链上地址时，返回 null。 */
export function resolveScannedAddress(
  currency: string,
  network: string,
  raw: string,
): string | null {
  const candidates = [extractQrAddress(raw), queryAddress(raw), raw.trim()];
  for (const candidate of candidates) {
    if (!candidate) continue;
    if (!addressLooksValid(currency, network, candidate)) continue;
    if (!addressMatchesKnownShape(candidate)) continue;
    return candidate;
  }
  return null;
}
