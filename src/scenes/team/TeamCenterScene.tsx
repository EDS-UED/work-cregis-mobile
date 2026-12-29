import { useTranslation } from 'react-i18next';
import { useCallback, useLayoutEffect, useState, type ComponentType } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';

import { shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';
import { egNavBarNativeStackClearHeaderItems } from '@/navigation/screenOptions/egNavBarNativeStackClearHeaderItems';
import {
  renderTeamCenterNativeHeaderTitle,
  teamCenterOpenSwitcherRef,
} from '@/scenes/team/teamCenterNativeHeader';

import type { HomeStackParamList } from '@/navigation/types';
import { useHomeStore } from '@/store';
import { CregisSplitPage, useCregisSplitPage } from '@/scenes/shared/CregisSplitPage';
import { TeamCenterContent } from '@/scenes/team/TeamCenterContent';
import { TeamCenterNavTitle } from '@/scenes/team/TeamCenterNavTitle';
import { TeamSwitcherSheet } from '@/scenes/team/TeamSwitcherSheet';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import type { TeamCenterDetailId } from '@/scenes/team/teamCenterDetail';
import { TEAM_CENTER_MENU_ITEM_ORDER } from '@/scenes/team/teamCenterMenuCatalog';

type TeamCenterNav = StackNavigationProp<HomeStackParamList, 'TeamCenter'>;

let teamCenterDetailPage: ComponentType<{ id: TeamCenterDetailId }> | null = null;

function TeamCenterDetailPane({ id }: { id: TeamCenterDetailId }) {
  if (!teamCenterDetailPage) {
    teamCenterDetailPage = require('@/scenes/team/TeamCenterDetailScene')
      .TeamCenterDetailPage as ComponentType<{ id: TeamCenterDetailId }>;
  }
  const Page = teamCenterDetailPage;
  return <Page key={id} id={id} />;
}

export function TeamCenterScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<TeamCenterNav>();
  const teamDisplayName = useHomeStore((state) => state.teamDisplayName);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const split = useCregisSplitPage<TeamCenterDetailId>(TEAM_CENTER_MENU_ITEM_ORDER[0]);
  const { open } = split;

  const openSwitcher = useCallback(() => setSwitcherOpen(true), []);
  const closeSwitcher = useCallback(() => setSwitcherOpen(false), []);

  useLayoutEffect(() => {
    teamCenterOpenSwitcherRef.current = openSwitcher;
    return () => {
      teamCenterOpenSwitcherRef.current = null;
    };
  }, [openSwitcher]);

  const applyNativeTeamCenterHeader = useCallback(() => {
    if (!shouldUseEgNavBarNativeStack()) {
      return;
    }
    navigation.setOptions({
      headerTitle: renderTeamCenterNativeHeaderTitle,
      ...egNavBarNativeStackClearHeaderItems(),
    });
  }, [navigation]);

  useLayoutEffect(() => {
    applyNativeTeamCenterHeader();
  }, [applyNativeTeamCenterHeader]);

  useFocusEffect(
    useCallback(() => {
      applyNativeTeamCenterHeader();
    }, [applyNativeTeamCenterHeader]),
  );
  const openDetail = useCallback(
    (id: TeamCenterDetailId) => {
      if (id === 'aml') {
        open('aml', () => navigation.navigate('AmlQueryRecords'));
        return;
      }
      if (id === 'addressBook') {
        open('addressBook', () => navigation.navigate('Whitelist', { entry: Date.now() }));
        return;
      }
      open(id, () => navigation.navigate('TeamCenterDetail', { id }));
    },
    [navigation, open],
  );

  const renderNavTitle = useCallback(
    () => <TeamCenterNavTitle onOpenSwitcher={openSwitcher} />,
    [openSwitcher],
  );

  return (
    <>
      <CregisSplitPage
        state={split}
        auxiliary={
          <SceneScaffold
            title={teamDisplayName}
            showNavBack
            shortPageScrollLayout
            pageBackground="default"
            customHeaderTitle={renderNavTitle}
            navRight={{
              kind: 'icon',
              icon: 'eds-arrow-down-ios',
              accessibilityLabel: t('team.openSwitcher', { name: teamDisplayName }),
              onPress: openSwitcher,
            }}
          >
            <TeamCenterContent onOpenDetail={openDetail} />
          </SceneScaffold>
        }
        renderPrimary={(id) => <TeamCenterDetailPane id={id} />}
      />
      <TeamSwitcherSheet visible={switcherOpen} onDismiss={closeSwitcher} />
    </>
  );
}
