import { memo, useCallback, useEffect, useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';

import { TeamPlanEgPageShotTrigger } from '@/scenes/team/teamPlanEgPageShot';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPx } from '@/utils/edsTheme';

import {
  TeamCenterPlanCardContent,
  useTeamCenterPlanCardShellStyle,
} from '@/scenes/team/TeamCenterPlanCardContent';
import {
  getTeamPlanCardLastLayoutSize,
  setTeamPlanCardLastLayoutSize,
} from '@/scenes/team/teamPlanCardLayout';
import { TEAM_PLAN_PAGE_SHOT_ID } from '@/scenes/team/teamPlanPageShot';
import { releaseTeamPlanPageShotCovering } from '@/scenes/team/teamPlanPageShotCovering';

const TeamCenterPlanCardFace = memo(function TeamCenterPlanCardFace() {
  const shellStyles = useTeamCenterPlanCardShellStyle();
  const [cardSize, setCardSize] = useState(getTeamPlanCardLastLayoutSize);

  const onCardLayout = useCallback((event: LayoutChangeEvent) => {
    const next = {
      width: event.nativeEvent.layout.width,
      height: event.nativeEvent.layout.height,
    };
    setTeamPlanCardLastLayoutSize(next);
    setCardSize((prev) =>
      prev.width === next.width && prev.height === next.height ? prev : next,
    );
  }, []);

  return (
    <View style={shellStyles.card} onLayout={onCardLayout}>
      <TeamCenterPlanCardContent width={cardSize.width} height={cardSize.height} />
    </View>
  );
});

/** 团队中心套餐卡 · 列表稿面独立于订阅 Hero；展开为 `stretch` page-shot，近卡片段由 `morph` 叠出本卡外观。 */
export function TeamCenterPlanCard() {
  const { t } = useTranslation();
  const { spacing } = useEdsTheme();

  useEffect(() => releaseTeamPlanPageShotCovering(), []);

  return (
    <View style={{ alignSelf: 'stretch' }}>
      <TeamPlanEgPageShotTrigger
        id={TEAM_PLAN_PAGE_SHOT_ID}
        radius={edsPx(spacing['radius-md'])}
        stretch
        morph
        accessibilityLabel={t('team.subscription')}
      >
        <TeamCenterPlanCardFace />
      </TeamPlanEgPageShotTrigger>
    </View>
  );
}
