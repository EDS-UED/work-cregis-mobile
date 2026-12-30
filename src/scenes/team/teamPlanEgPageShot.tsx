import type { EgPageShotProps, EgPageShotTriggerProps } from '@/eds/page-shot';
import { EgPageShot, EgPageShotTrigger } from '@/eds/page-shot';

/** 团队套餐 / 订阅 page-shot · 关页与动效走 DS 默认（长按下滑、停顶下拉、左缘侧滑、关闭）。 */
export function TeamPlanEgPageShot(props: EgPageShotProps) {
  return <EgPageShot {...props} />;
}

/** 须与 `TeamPlanEgPageShot` 成对使用（同 Context）。 */
export function TeamPlanEgPageShotTrigger(props: EgPageShotTriggerProps) {
  return <EgPageShotTrigger {...props} />;
}
