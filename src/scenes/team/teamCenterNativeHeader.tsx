import type { ReactElement } from 'react';

import { TeamCenterNavTitle } from '@/scenes/team/TeamCenterNavTitle';

/** iOS 26+ 路由 `screenOptions` 与屏内 `SceneScaffold` 共用 · 避免首帧仅有 `title` 字符串、栏右仍挂首页扫码。 */
export const teamCenterOpenSwitcherRef: { current: (() => void) | null } = {
  current: null,
};

export function renderTeamCenterNativeHeaderTitle(): ReactElement {
  return (
    <TeamCenterNavTitle
      onOpenSwitcher={() => {
        teamCenterOpenSwitcherRef.current?.();
      }}
    />
  );
}