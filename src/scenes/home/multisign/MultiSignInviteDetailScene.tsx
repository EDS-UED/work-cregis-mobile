import { useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';

import { EgAvatar } from '@/eds/button-glass';
import { EgItem, EgItemGroup } from '@/eds/item';
import { EgDecorButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import {
  MULTI_SIGN_ACTION_BUTTON,
  MultiSignBottomChrome,
} from '@/scenes/home/multisign/MultiSignBottomChrome';
import { leaveMultiSignToHome } from '@/scenes/home/multisign/leaveMultiSignToHome';
import { MultiSignTxInfo } from '@/scenes/home/multisign/MultiSignTxInfo';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import {
  presentCregisVerify,
  showCregisToast,
  useHomeMultiSignStore,
  useHomeStore,
} from '@/store';
import { edsPx } from '@/utils/edsTheme';
import { maskEmail } from '@/utils/maskEmail';

export function MultiSignInviteDetailScene() {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList>>();
  const route = useRoute<RouteProp<HomeStackParamList, 'MultiSignInviteDetail'>>();
  const invite = useHomeMultiSignStore((state) =>
    state.invites.find((entry) => entry.id === route.params.inviteId),
  );
  const overlay = useHomeMultiSignStore((state) => state.overlay);
  const pendingJoinInviteId = useHomeMultiSignStore((state) => state.pendingJoinInviteId);
  const setOverlay = useHomeMultiSignStore((state) => state.setOverlay);
  const setPendingJoinInviteId = useHomeMultiSignStore((state) => state.setPendingJoinInviteId);
  const walletShardImported = useHomeStore((state) => state.walletShardImported);
  const todoBusinessType = useHomeStore((state) => {
    const todo = state.todoItems.find((item) => item.id === invite?.todoId);
    return todo?.detail.businessType ?? 'paymentRequest';
  });

  const join = useCallback(() => {
    if (!invite) {
      return;
    }
    if (invite.expired) {
      useHomeMultiSignStore.getState().removeInvite(invite.id);
      showCregisToast(t('home.multiSignInviteExpired'));
      leaveMultiSignToHome(navigation);
      return;
    }
    if (!useHomeStore.getState().walletShardImported) {
      setPendingJoinInviteId(invite.id);
      setOverlay('shard');
      return;
    }
    presentCregisVerify({
      type: 'trade-password',
      validate: isCregisMockTradePassword,
      onSuccess: () => {
        useHomeMultiSignStore.getState().startParticipantSession({
          todoId: invite.todoId,
          role: 'participant',
          status: 'waiting',
          requiredCount: 2,
          joinedCount: 2,
          thresholdM: 2,
          thresholdN: 3,
          amount: invite.amount,
          currency: invite.currency,
          businessType: todoBusinessType,
          initiatorName: invite.inviterName,
          senderAddress: invite.senderAddress,
          recipientAddress: invite.recipientAddress,
          minerFee: '0.002 ETH',
          mpcNetwork: 'asia-east',
          members: [
            {
              name: invite.inviterName,
              email: invite.inviterEmail,
              colorIndex: invite.inviterColorIndex,
              joined: true,
            },
            {
              name: useHomeStore.getState().userDisplayName,
              email: useHomeStore.getState().accountEmail,
              colorIndex: useHomeStore.getState().userAvatarColorIndex,
              joined: true,
            },
          ],
        });
        useHomeMultiSignStore.getState().removeInvite(invite.id);
        navigation.navigate('MultiSignParticipantWait');
      },
    });
  }, [invite, navigation, setOverlay, setPendingJoinInviteId, t, todoBusinessType]);

  useEffect(() => {
    if (!invite || pendingJoinInviteId !== invite.id || !walletShardImported || overlay) {
      return;
    }
    setPendingJoinInviteId(null);
    join();
  }, [invite, join, overlay, pendingJoinInviteId, setPendingJoinInviteId, walletShardImported]);

  if (!invite) {
    return (
      <SceneScaffold title={t('home.multiSignInviteTitle')} showNavBack>
        <SceneText variant="body">{t('home.todoEmpty')}</SceneText>
      </SceneScaffold>
    );
  }

  return (
    <SceneScaffold title={t('home.multiSignInviteTitle')} showNavBack>
      <View style={{ gap: edsPx(spacing['spacing-4']) }}>
        <EgItemGroup mode={mode}>
          <EgItem
            mode={mode}
            label={invite.inviterName}
            subLabel={maskEmail(invite.inviterEmail)}
            icon={
              <EgAvatar
                name={invite.inviterName}
                size="sm"
                colorIndex={invite.inviterColorIndex}
                accessibilityLabel={invite.inviterName}
              />
            }
            trailingEnabled={false}
            showDivider={false}
          />
        </EgItemGroup>
        <SceneText variant="body">{t('home.multiSignInviteYou')}</SceneText>
        <SceneText variant="bodyMediumStrong">{t('home.multiSignTxInfo')}</SceneText>
        <MultiSignTxInfo
          amount={invite.amount}
          currency={invite.currency}
          senderAddress={invite.senderAddress}
          recipientAddress={invite.recipientAddress}
        />
        <MultiSignBottomChrome>
          <EgDecorButton
            label={t('home.multiSignJoin')}
            mode={mode}
            size="lg"
            figmaType="primary"
            onPress={join}
            style={MULTI_SIGN_ACTION_BUTTON}
            testID="multi-sign-invite-join"
          />
        </MultiSignBottomChrome>
      </View>
    </SceneScaffold>
  );
}
