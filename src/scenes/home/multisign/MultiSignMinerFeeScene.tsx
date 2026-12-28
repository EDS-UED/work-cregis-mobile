import { useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';

import { EgInput } from '@/eds/input';
import { EgDecorButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import {
  MULTI_SIGN_ACTION_BUTTON,
  MultiSignBottomChrome,
} from '@/scenes/home/multisign/MultiSignBottomChrome';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { useHomeMultiSignStore } from '@/store';
import { edsPx } from '@/utils/edsTheme';

export function MultiSignMinerFeeScene() {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList>>();
  const session = useHomeMultiSignStore((state) => state.session);
  const setMinerFee = useHomeMultiSignStore((state) => state.setMinerFee);
  const [fee, setFee] = useState(session?.minerFee ?? '0.002 ETH');

  return (
    <SceneScaffold title={t('home.multiSignMinerFeeTitle')} showNavBack>
      <View style={{ gap: edsPx(spacing['spacing-3']) }}>
        <SceneText variant="body">{t('home.multiSignMinerFeeBody')}</SceneText>
        <EgInput
          mode={mode}
          value={fee}
          onChangeText={setFee}
          accessibilityLabel={t('home.multiSignMinerFeeTitle')}
        />
        <MultiSignBottomChrome>
          <EgDecorButton
            label={t('home.todoConfirmOk')}
            mode={mode}
            size="lg"
            figmaType="primary"
            onPress={() => {
              setMinerFee(fee);
              navigation.navigate('MultiSignSigning');
            }}
            style={MULTI_SIGN_ACTION_BUTTON}
            testID="multi-sign-miner-fee-confirm"
          />
        </MultiSignBottomChrome>
      </View>
    </SceneScaffold>
  );
}
