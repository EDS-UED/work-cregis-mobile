import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { isShellDebugEnabled } from '@/dev/shell-debug/shellDebugEnabled';
import { useShellDebugQaHomeTodoStore } from '@/dev/shell-debug/useShellDebugQaHomeTodoStore';
import { leaveMultiSignToHome } from '@/scenes/home/multisign/leaveMultiSignToHome';
import { MultiSignTxInfo } from '@/scenes/home/multisign/MultiSignTxInfo';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import {
  showCregisStatusCard,
  useHomeMultiSignStore,
  useHomeStore,
  type HomeMultiSignSession,
} from '@/store';
import { edsPx } from '@/utils/edsTheme';

export function MultiSignSigningScene() {
  const { t } = useTranslation();
  const { spacing } = useEdsTheme();
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList>>();
  const session = useHomeMultiSignStore((state) => state.session);
  const signingNonce = useHomeMultiSignStore((state) => state.signingNonce);
  const setSessionStatus = useHomeMultiSignStore((state) => state.setSessionStatus);
  const clearSession = useHomeMultiSignStore((state) => state.clearSession);
  const setOverlay = useHomeMultiSignStore((state) => state.setOverlay);
  const [snapshot] = useState<HomeMultiSignSession | null>(
    () => useHomeMultiSignStore.getState().session,
  );
  const [phase, setPhase] = useState<'signing' | 'broadcasting'>('signing');

  useEffect(() => {
    if (!snapshot) {
      leaveMultiSignToHome(navigation);
      return;
    }
    setPhase('signing');
    setSessionStatus('signing');
    const broadcast = setTimeout(() => {
      setPhase('broadcasting');
      setSessionStatus('broadcasting');
    }, 1200);
    const done = setTimeout(() => {
      const fault = isShellDebugEnabled()
        ? useShellDebugQaHomeTodoStore.getState().multiSignFault
        : 'none';
      if (fault === 'network' && signingNonce === 0) {
        setOverlay('network');
        return;
      }
      if (snapshot.todoId) {
        useHomeStore.getState().removeTodoItem(snapshot.todoId);
      }
      clearSession();
      showCregisStatusCard(t('home.multiSignTxSent'));
      leaveMultiSignToHome(navigation);
    }, 2600);
    return () => {
      clearTimeout(broadcast);
      clearTimeout(done);
    };
  }, [clearSession, navigation, setOverlay, setSessionStatus, signingNonce, snapshot, t]);

  const shown = session ?? snapshot;

  if (!shown) {
    return (
      <SceneScaffold title={t('home.multiSignSigningTitle')} showNavBack>
        <SceneText variant="body">{t('home.todoEmpty')}</SceneText>
      </SceneScaffold>
    );
  }

  return (
    <SceneScaffold title={t('home.multiSignSigningTitle')} showNavBack>
      <View style={{ gap: edsPx(spacing['spacing-4']) }}>
        <SceneText variant="title">
          {phase === 'broadcasting' ? t('home.multiSignBroadcasting') : t('home.multiSignSigning')}
        </SceneText>
        <SceneText variant="body">{t('home.multiSignKeepOpen')}</SceneText>
        <MultiSignTxInfo
          amount={shown.amount}
          currency={shown.currency}
          senderAddress={shown.senderAddress}
          recipientAddress={shown.recipientAddress}
          minerFee={shown.minerFee}
          mpcNetwork={shown.mpcNetwork}
        />
      </View>
    </SceneScaffold>
  );
}
