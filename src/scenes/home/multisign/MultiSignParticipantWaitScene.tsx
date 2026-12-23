import { useEffect } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';

import { EgOptionButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { isShellDebugEnabled } from '@/dev/shell-debug/shellDebugEnabled';
import { useShellDebugQaHomeTodoStore } from '@/dev/shell-debug/useShellDebugQaHomeTodoStore';
import {
  MULTI_SIGN_ACTION_BUTTON,
  MultiSignBottomChrome,
} from '@/scenes/home/multisign/MultiSignBottomChrome';
import { leaveMultiSignToHome } from '@/scenes/home/multisign/leaveMultiSignToHome';
import { MultiSignMemberList } from '@/scenes/home/multisign/MultiSignMemberList';
import { MultiSignTxInfo } from '@/scenes/home/multisign/MultiSignTxInfo';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { showCregisStatusCard, useHomeMultiSignStore, useHomeStore } from '@/store';
import { edsPx } from '@/utils/edsTheme';
import { mpcNetworkLabel } from '@/utils/mpcNetworkLabel';

export function MultiSignParticipantWaitScene() {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList>>();
  const session = useHomeMultiSignStore((state) => state.session);
  const markReady = useHomeMultiSignStore((state) => state.markReady);
  const clearSession = useHomeMultiSignStore((state) => state.clearSession);
  const setOverlay = useHomeMultiSignStore((state) => state.setOverlay);

  useEffect(() => {
    const fault = isShellDebugEnabled()
      ? useShellDebugQaHomeTodoStore.getState().multiSignFault
      : 'none';
    if (fault === 'member-left') {
      const fail = setTimeout(() => setOverlay('fail'), 1600);
      return () => clearTimeout(fail);
    }
    const timer = setTimeout(() => {
      markReady();
    }, 1600);
    const done = setTimeout(() => {
      const todoId = useHomeMultiSignStore.getState().session?.todoId;
      if (todoId) {
        useHomeStore.getState().removeTodoItem(todoId);
      }
      clearSession();
      showCregisStatusCard(t('home.multiSignTxSent'));
      leaveMultiSignToHome(navigation);
    }, 4200);
    return () => {
      clearTimeout(timer);
      clearTimeout(done);
    };
  }, [clearSession, markReady, navigation, setOverlay, t]);

  if (!session) {
    return (
      <SceneScaffold title={t('home.multiSignParticipantTitle')} showNavBack>
        <SceneText variant="body">{t('home.todoEmpty')}</SceneText>
      </SceneScaffold>
    );
  }

  const ready = session.status === 'ready' || session.status === 'signing' || session.status === 'broadcasting';

  return (
    <SceneScaffold title={t('home.multiSignParticipantTitle')} showNavBack>
      <View style={{ gap: edsPx(spacing['spacing-4']) }}>
        <SceneText variant="title">
          {ready ? t('home.multiSignReady') : t('home.multiSignWaiting')}
        </SceneText>
        <SceneText variant="body">
          {ready
            ? t('home.multiSignWaitInitiator')
            : t('home.multiSignJoinProgress', {
                required: session.requiredCount,
                joined: session.joinedCount,
              })}
        </SceneText>
        <SceneText variant="bodyMediumStrong">{t('home.multiSignTxInfo')}</SceneText>
        <MultiSignTxInfo
          amount={session.amount}
          currency={session.currency}
          businessType={session.businessType}
          initiatorName={session.initiatorName}
          senderAddress={session.senderAddress}
          recipientAddress={session.recipientAddress}
        />
        <SceneText variant="bodyMediumStrong">{t('home.multiSignThreshold')}</SceneText>
        <SceneText variant="body">{`${session.thresholdM}/${session.thresholdN}`}</SceneText>
        <SceneText variant="bodyMediumStrong">{t('home.multiSignMembers')}</SceneText>
        <MultiSignMemberList members={session.members} />
        <SceneText variant="bodyMediumStrong">{t('home.multiSignMpc')}</SceneText>
        <SceneText variant="body">{mpcNetworkLabel(session.mpcNetwork, t)}</SceneText>
        <MultiSignBottomChrome>
          <EgOptionButton
            label={t('common.close')}
            mode={mode}
            size="lg"
            figmaType="primary"
            onPress={() => setOverlay('cancel')}
            style={MULTI_SIGN_ACTION_BUTTON}
            testID="multi-sign-participant-close"
          />
        </MultiSignBottomChrome>
      </View>
    </SceneScaffold>
  );
}
