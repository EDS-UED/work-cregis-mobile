import type { CregisNavAction } from '@/scenes/shared/CregisSplitPage';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { TeamMemberSearchDock } from '@/scenes/team/detail/TeamMemberSearchDock';
import { TeamRolesDetailContent } from '@/scenes/team/detail/TeamRolesDetailContent';
import { teamMemberSearchChromeReserve } from '@/scenes/team/detail/teamMemberSearchDockLayout';

type TeamRoleManagementSceneProps = {
  title: string;
  overlayNavTrailing?: React.ReactNode;
  navRight?: CregisNavAction;
};

/** 角色管理 · 底栏 `EgSearch`（与成员管理同源）。 */
export function TeamRoleManagementScene({
  title,
  overlayNavTrailing,
  navRight,
}: TeamRoleManagementSceneProps) {
  const { spacing } = useEdsTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const chromeReserve = teamMemberSearchChromeReserve(spacing, insets.bottom);

  return (
    <SceneScaffold
      title={title}
      showNavBack
      pageBackground="default"
      shortPageScrollLayout
      fixedBottomChromeReserve={chromeReserve}
      overlayNavTrailing={overlayNavTrailing}
      navRight={navRight}
      fixedBottomChrome={
        <TeamMemberSearchDock query={query} onChangeQuery={setQuery} />
      }
    >
      <TeamRolesDetailContent query={query} />
    </SceneScaffold>
  );
}