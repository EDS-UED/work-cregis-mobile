import type { EgPageShotProps, EgPageShotTriggerProps } from '@/eds/page-shot';
import { EgPageShot, EgPageShotTrigger } from '@/eds/page-shot';

/** 团队套餐 / 订阅 page-shot · 无长按关页（停顶下拉关页 + 左缘侧滑保留）。 */
export function TeamPlanEgPageShot(props: EgPageShotProps) {
  return <EgPageShot longPressDismiss={false} {...props} />;
}

/** 须与 `TeamPlanEgPageShot` 成对使用（同 Context）。 */
export function TeamPlanEgPageShotTrigger(props: EgPageShotTriggerProps) {
  return <EgPageShotTrigger {...props} />;
}
