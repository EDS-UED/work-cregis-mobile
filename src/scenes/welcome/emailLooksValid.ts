const PRINTABLE_ASCII = /^[\x21-\x7E]+$/;
const LOCAL_CHARS = /^[A-Za-z0-9._%+-]+$/;
const DOMAIN_CHARS = /^[A-Za-z0-9.-]+$/;
const DOMAIN_LABEL = /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/;
const TLD = /^[A-Za-z]{2,}$/;

/** 创建账户 / 已有账户登录：邮箱须是完整、未编码的 ASCII 地址。 */
export function emailLooksValid(value: string): boolean {
  if (value.length === 0 || value !== value.trim()) return false;
  if (!PRINTABLE_ASCII.test(value)) return false;

  const at = value.indexOf('@');
  if (at <= 0 || at !== value.lastIndexOf('@') || at === value.length - 1) return false;

  const local = value.slice(0, at);
  const domain = value.slice(at + 1);
  if (!LOCAL_CHARS.test(local)) return false;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  if (!DOMAIN_CHARS.test(domain)) return false;
  if (domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) return false;

  const labels = domain.split('.');
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1] ?? '';
  if (!TLD.test(tld)) return false;
  return labels.every((label) => DOMAIN_LABEL.test(label));
}
