/** 详情地址默认展示 · 前 6 + … + 后 6（与 Desktop 待办详情溢出默认态一致）。 */
export type DetailAddressOverflowParts = {
  head: string;
  ellipsis: string;
  tail: string;
  full: string;
};

export function formatDetailAddressOverflow(address: string): DetailAddressOverflowParts {
  const full = address.trim();
  if (full.length <= 14) {
    return { head: full, ellipsis: '', tail: '', full };
  }
  return {
    head: full.slice(0, 6),
    ellipsis: '...',
    tail: full.slice(-6),
    full,
  };
}