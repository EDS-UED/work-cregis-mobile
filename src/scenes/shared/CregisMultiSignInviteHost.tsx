import { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { isShellDebugEnabled } from '@/dev/shell-debug/shellDebugEnabled';
import { useShellDebugQaHomeTodoStore } from '@/dev/shell-debug/useShellDebugQaHomeTodoStore';
import { EgAvatar } from '@/eds/button-glass';
import { egNavBarScrollContentReserve } from '@/eds/nav-bar';
import { EgDecorButton } from '@/eds/scene-buttons';
import { EgItem, EgItemGroup } from '@/eds/item';
import { EgSheets } from '@/eds/sheets';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  cregisNavigateHome,
  inviteBannerSitsBelowStatusBar,
  useCregisFocusedRouteName,
} from '@/navigation/cregisNavigationRef';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { SceneText } from '@/scenes/shared/SceneText';
import { useHomeMultiSignStore } from '@/store';
import { edsPx } from '@/utils/edsTheme';
import { formatMobileDateTime } from '@/utils/formatMobileDateTime';
import { maskEmail } from '@/utils/maskEmail';

/** 任意页顶部 · 「x 笔多签邀请」。 */
export function CregisMultiSignInviteHost() {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const insets = useSafeAreaInsets();
  const routeName = useCregisFocusedRouteName();
  const invites = useHomeMultiSignStore((state) => state.invites);
  const [listVisible, setListVisible] = useState(false);

  const openInvite = useCallback((inviteId: string) => {
    setListVisible(false);
    cregisNavigateHome('MultiSignInviteDetail', { inviteId });
  }, []);

  const onBannerPress = useCallback(() => {
    if (invites.length === 1 && invites[0]) {
      openInvite(invites[0].id);
      return;
    }
    if (invites.length > 1) {
      setListVisible(true);
    }
  }, [invites, openInvite]);

  const qaPendingInviteOpen = useShellDebugQaHomeTodoStore((state) => state.pendingInviteOpen);
  useEffect(() => {
    if (!isShellDebugEnabled() || !qaPendingInviteOpen) {
      return;
    }
    useShellDebugQaHomeTodoStore.getState().setPendingInviteOpen(false);
    onBannerPress();
  }, [onBannerPress, qaPendingInviteOpen]);

  const qaTargetPending = useShellDebugQaHomeTodoStore((state) => state.pendingTarget != null);
  useEffect(() => {
    if (invites.length === 0 || (isShellDebugEnabled() && qaTargetPending)) {
      setListVisible(false);
    }
  }, [invites.length, qaTargetPending]);

  const bannerLabel = useMemo(
    () => t('home.multiSignInviteBanner', { count: invites.length }),
    [invites.length, t],
  );

  return (
    <>
      {invites.length > 0 ? (
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            top:
              (inviteBannerSitsBelowStatusBar(routeName)
                ? insets.top
                : egNavBarScrollContentReserve(insets.top)) + edsPx(spacing['spacing-2']),
            left: edsPx(spacing['spacing-5']),
            right: edsPx(spacing['spacing-5']),
            zIndex: 20,
          }}
        >
          <EgItemGroup mode={mode}>
            <EgItem
              mode={mode}
              label={bannerLabel}
              onPress={onBannerPress}
              testID="multi-sign-invite-banner"
              accessibilityLabel={bannerLabel}
            />
          </EgItemGroup>
        </View>
      ) : null}
      <EgSheets
        visible={listVisible}
        onDismiss={() => setListVisible(false)}
        mode={mode}
        {...cregisEgSheetsScrollEdgeProps}
        showRight
        showActions={false}
        dismissible
        detents={['adaptive', 'large']}
        initialDetent="adaptive"
      >
        <View style={{ gap: edsPx(spacing['spacing-4']), alignSelf: 'stretch' }}>
          <SceneText variant="title">{t('home.multiSignInviteListTitle')}</SceneText>
          <EgItemGroup mode={mode}>
            {invites.map((invite) => (
              <EgItem
                key={invite.id}
                mode={mode}
                label={`${invite.inviterName} ${t('home.multiSignInviteYou')}`}
                subLabel={`${maskEmail(invite.inviterEmail)} · ${formatMobileDateTime(invite.invitedAt)}`}
                icon={
                  <EgAvatar
                    name={invite.inviterName}
                    size="sm"
                    colorIndex={invite.inviterColorIndex}
                    accessibilityLabel={invite.inviterName}
                  />
                }
                trailingDisplay="custom"
                trailing={
                  <EgDecorButton
                    label={t('home.multiSignInviteView')}
                    mode={mode}
                    size="md"
                    figmaType="primary"
                    onPress={() => openInvite(invite.id)}
                    testID={`multi-sign-invite-view-${invite.id}`}
                  />
                }
                showDivider={invite.id !== invites[invites.length - 1]?.id}
              />
            ))}
          </EgItemGroup>
        </View>
      </EgSheets>
    </>
  );
}
