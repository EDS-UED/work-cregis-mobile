import type { RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { useHideTabBarForInnerPage } from '@/hooks/useHideTabBarForInnerPage';
import { useIsCregisSplitPrimaryPane } from '@/scenes/shared/CregisSplitPage';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { TeamCenterDetailBody } from '@/scenes/team/detail/TeamCenterDetailBody';
import { TeamMemberManagementScene } from '@/scenes/team/detail/TeamMemberManagementScene';
import { AddressBookScene } from '@/scenes/address-book/AddressBookScene';
import { TeamRoleManagementScene } from '@/scenes/team/detail/TeamRoleManagementScene';
import { AmlQueryRecordsRouteScene } from '@/scenes/aml/AmlTabWorkspace';
import { TeamInfoDetailActions } from '@/scenes/team/detail/TeamInfoDetailActions';
import { teamInfoActionsChromeReserve } from '@/scenes/team/detail/teamInfoActionsLayout';
import { teamCenterDetailNavAction } from '@/scenes/team/detail/TeamCenterDetailNavParts';
import { useTeamCenterDetailNavExtras } from '@/scenes/team/detail/useTeamCenterDetailNavExtras';
import { teamCenterDetailTitleKey, type TeamCenterDetailId } from '@/scenes/team/teamCenterDetail';

type TeamCenterDetailSceneProps = {
  route: RouteProp<HomeStackParamList, 'TeamCenterDetail'>;
};

/** 团队中心子页 · Stack 路由入口。 */
export function TeamCenterDetailScene({ route }: TeamCenterDetailSceneProps) {
  return <TeamCenterDetailPage id={route.params.id} />;
}

/** 团队中心子页 · 按 id 挂载 EgDataList 等业务正文（Stack 页 / 并排主视图共用）。 */
export function TeamCenterDetailPage({ id }: { id: TeamCenterDetailId }) {
  const { t } = useTranslation();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const splitPrimary = useIsCregisSplitPrimaryPane();
  const title = t(teamCenterDetailTitleKey(id));
  const navExtras = useTeamCenterDetailNavExtras(id);
  /** iOS 26+ Stack 页右区走系统栏；并排主视图由 `EgSplitPage` 顶栏 / 侧边工具栏承载（`navRight`）。 */
  const overlayNavTrailing = nativeNavBar ? undefined : navExtras ?? undefined;
  const navRight = teamCenterDetailNavAction(id, t);
  const { spacing } = useEdsTheme();
  const insets = useSafeAreaInsets();
  const teamInfoChromeReserve = teamInfoActionsChromeReserve(spacing, insets.bottom);

  useHideTabBarForInnerPage(!splitPrimary);

  const listBacked = id !== 'aml' && id !== 'teamInfo' && id !== 'teamAccount';

  if (id === 'memberManagement') {
    return <TeamMemberManagementScene title={title} overlayNavTrailing={overlayNavTrailing} navRight={navRight} />;
  }

  if (id === 'roleManagement') {
    return <TeamRoleManagementScene title={title} overlayNavTrailing={overlayNavTrailing} navRight={navRight} />;
  }

  if (id === 'addressBook') {
    return <AddressBookScene />;
  }

  if (id === 'aml') {
    return <AmlQueryRecordsRouteScene />;
  }

  const teamInfoPage = id === 'teamInfo';
  const shortPageLayout = listBacked || teamInfoPage;

  return (
    <SceneScaffold
      title={title}
      showNavBack
      showNavTitle={!teamInfoPage}
      shortPageScrollLayout={shortPageLayout}
      bodyShowsVerticalScrollIndicator={teamInfoPage ? false : undefined}
      contentPaddingHorizontal={teamInfoPage ? 0 : undefined}
      contentPaddingBottom={teamInfoPage ? 0 : undefined}
      fixedBottomChrome={teamInfoPage ? <TeamInfoDetailActions /> : undefined}
      fixedBottomChromeReserve={teamInfoPage ? teamInfoChromeReserve : undefined}
      pageBackground="default"
      overlayNavTrailing={overlayNavTrailing}
      navRight={navRight}
    >
      <TeamCenterDetailBody id={id} />
    </SceneScaffold>
  );
}
