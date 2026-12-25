/** 邮箱脱敏 · `a***@domain`（本地段首字母 + `***`）。展示用，非加密存储。 */
export function maskEmail(email: string): string {
  const trimmed = email.trim();
  const at = trimmed.indexOf('@');
  if (at <= 0) return trimmed;
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at);
  if (local.length === 0) return trimmed;
  return `${local[0]}***${domain}`;
}