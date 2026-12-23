import type { CregisNavAction } from '@/scenes/shared/CregisSplitPage';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { TeamMembersDetailContent } from '@/scenes/team/detail/TeamMembersDetailContent';
import { TeamMemberSearchDock } from '@/scenes/team/detail/TeamMemberSearchDock';
import { teamMemberSearchChromeReserve } from '@/scenes/team/detail/teamMemberSearchDockLayout';

type TeamMemberManagementSceneProps = {
  title: string;
  overlayNavTrailing?: React.ReactNode;
  navRight?: CregisNavAction;
};

/** 成员管理 · 底栏 `EgSearch`（无右侧字母索引）。 */
export function TeamMemberManagementScene({
  title,
  overlayNavTrailing,
  navRight,
}: TeamMemberManagementSceneProps) {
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
      bodyShowsVerticalScrollIndicator={false}
      fixedBottomChromeReserve={chromeReserve}
      overlayNavTrailing={overlayNavTrailing}
      navRight={navRight}
      fixedBottomChrome={
        <TeamMemberSearchDock query={query} onChangeQuery={setQuery} />
      }
    >
      <TeamMembersDetailContent query={query} />
    </SceneScaffold>
  );
}