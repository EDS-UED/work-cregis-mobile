import { useState } from 'react';
import { View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { EgInput } from '@/eds/input';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

/** 黑名单。查询详情跳入时带上地址。 */
export function BlacklistScene() {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const route = useRoute<RouteProp<HomeStackParamList, 'Blacklist'>>();
  const [address, setAddress] = useState(route.params.address);

  return (
    <SceneScaffold title={t('home.blacklist')} showNavBack>
      <View style={{ gap: edsPx(spacing['spacing-2']) }}>
        <SceneText variant="bodySmallSecondary">{t('home.amlBlacklistAddress')}</SceneText>
        <EgInput
          mode={mode}
          size="xl"
          value={address}
          onChangeText={setAddress}
          accessibilityLabel={t('home.amlBlacklistAddress')}
          testID="aml-blacklist-address"
        />
      </View>
    </SceneScaffold>
  );
}
