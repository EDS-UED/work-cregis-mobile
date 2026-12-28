import { useEffect } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';

import { EgDecorButton, EgOptionButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import {
  MULTI_SIGN_ACTION_BUTTON,
  MultiSignBottomChrome,
} from '@/scenes/home/multisign/MultiSignBottomChrome';
import { MultiSignMemberList } from '@/scenes/home/multisign/MultiSignMemberList';
import { MultiSignTxInfo } from '@/scenes/home/multisign/MultiSignTxInfo';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { isShellDebugEnabled } from '@/dev/shell-debug/shellDebugEnabled';
import { useShellDebugQaHomeTodoStore } from '@/dev/shell-debug/useShellDebugQaHomeTodoStore';
import { useHomeMultiSignStore } from '@/store';
import { edsPx } from '@/utils/edsTheme';
import { mpcNetworkLabel } from '@/utils/mpcNetworkLabel';

export function MultiSignInitiatorWaitScene() {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList>>();
  const session = useHomeMultiSignStore((state) => state.session);
  const markReady = useHomeMultiSignStore((state) => state.markReady);
  const setOverlay = useHomeMultiSignStore((state) => state.setOverlay);
  const todoId = session?.todoId;
  const role = session?.role;

  useEffect(() => {
    if (!todoId || role !== 'initiator') {
      return;
    }
    const timer = setTimeout(() => {
      const fault = isShellDebugEnabled()
        ? useShellDebugQaHomeTodoStore.getState().multiSignFault
        : 'none';
      if (fault === 'member-left') {
        setOverlay('fail');
        return;
      }
      markReady();
    }, 1200);
    return () => clearTimeout(timer);
  }, [markReady, role, setOverlay, todoId]);

  if (!session) {
    return (
      <SceneScaffold title={t('home.multiSignInitiatorTitle')} showNavBack>
        <SceneText variant="body">{t('home.todoEmpty')}</SceneText>
      </SceneScaffold>
    );
  }

  const ready = session.status === 'ready';

  return (
    <SceneScaffold title={t('home.multiSignInitiatorTitle')} showNavBack>
      <View style={{ gap: edsPx(spacing['spacing-4']) }}>
        <SceneText variant="title">
          {ready ? t('home.multiSignReady') : t('home.multiSignWaiting')}
        </SceneText>
        <SceneText variant="body">
          {t('home.multiSignJoinProgress', {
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
          <EgDecorButton
            label={t('home.todoConfirmOk')}
            mode={mode}
            size="lg"
            figmaType="primary"
            disabled={!ready}
            onPress={() => navigation.navigate('MultiSignMinerFee')}
            style={MULTI_SIGN_ACTION_BUTTON}
            testID="multi-sign-initiator-confirm"
          />
          <EgOptionButton
            label={t('common.close')}
            mode={mode}
            size="lg"
            figmaType="primary"
            onPress={() => setOverlay('cancel')}
            style={MULTI_SIGN_ACTION_BUTTON}
            testID="multi-sign-initiator-close"
          />
        </MultiSignBottomChrome>
      </View>
    </SceneScaffold>
  );
}
