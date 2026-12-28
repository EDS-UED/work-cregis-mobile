import { EG_ITEM_MIN_HEIGHT } from '@/eds/item';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { useHomeMultiSignStore } from '@/store';
import { edsPx } from '@/utils/edsTheme';

/** 全局邀请条占位 · 避免挡住各页顶部内容。 */
export function useMultiSignInviteBannerReserve(): number {
  const { spacing } = useEdsTheme();
  const inviteCount = useHomeMultiSignStore((state) => state.invites.length);
  if (inviteCount === 0) {
    return 0;
  }
  return EG_ITEM_MIN_HEIGHT + edsPx(spacing['spacing-2']);
}
