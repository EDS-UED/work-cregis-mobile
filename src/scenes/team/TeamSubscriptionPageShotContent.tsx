import { memo } from 'react';

import { EgPageContentRevealRow } from '@/eds/page-content-reveal';
import { TeamSubscriptionAccountFinanceGroup } from '@/scenes/team/TeamSubscriptionAccountFinanceGroup';
import { TeamSubscriptionBenefitsCard } from '@/scenes/team/TeamSubscriptionBenefitsCard';
import { TeamSubscriptionSectionsDivider } from '@/scenes/team/TeamSubscriptionSectionsDivider';
import { TeamSubscriptionSupportBanner } from '@/scenes/team/TeamSubscriptionSupportBanner';

/** 订阅 page-shot 正文 · 权益｜5 条 item｜各以 module 分割线隔开 · 无区段标题 · 逐块内容波浪（EgPageShot `contentWave`）。 */
export const TeamSubscriptionPageShotContent = memo(function TeamSubscriptionPageShotContent() {
  return (
    <>
      <EgPageContentRevealRow index={0}>
        <TeamSubscriptionBenefitsCard onPressBenefits={() => undefined} />
      </EgPageContentRevealRow>

      <EgPageContentRevealRow index={1}>
        <TeamSubscriptionSectionsDivider />
      </EgPageContentRevealRow>

      <EgPageContentRevealRow index={2}>
        <TeamSubscriptionAccountFinanceGroup />
      </EgPageContentRevealRow>

      <EgPageContentRevealRow index={3}>
        <TeamSubscriptionSupportBanner onPressContact={() => undefined} />
      </EgPageContentRevealRow>
    </>
  );
});
