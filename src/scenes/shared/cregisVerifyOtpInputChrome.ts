import type { EgVerifyType } from '@/eds/verify';

/**
 * Cregis · Google / 邮箱 OTP 业务覆写。
 * 当前格背景走 DS 默认 `material-brand-weaken`（`--material-brand-weaken`），不在此覆写。
 */
export const CREGIS_VERIFY_OTP_POINTER_COLOR_TOKEN = 'material-decor' as const;

const OTP_CELL_TYPES = new Set<EgVerifyType>(['google', 'email']);

export function cregisVerifyOtpPointerColorToken(type: EgVerifyType): string | undefined {
  return OTP_CELL_TYPES.has(type) ? CREGIS_VERIFY_OTP_POINTER_COLOR_TOKEN : undefined;
}