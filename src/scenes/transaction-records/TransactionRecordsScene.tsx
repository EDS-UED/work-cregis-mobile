import { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';

import { EgDecorButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import type { TransactionRecordsStackParamList } from '@/navigation/types';
import { edsPx } from '@/utils/edsTheme';

type Props = StackScreenProps<TransactionRecordsStackParamList, 'TransactionRecordsMain'>;

/** 交易记录 Tab 根屏 · 通知模板差异入口（独立栈 · jojo 数据）。 */
export function TransactionRecordsScene({ navigation }: Props) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        list: {
          gap: edsPx(spacing['spacing-3']),
          alignSelf: 'stretch',
        },
        entryButton: {
          alignSelf: 'stretch',
        },
      }),
    [spacing],
  );

  const onPressNotificationDiff = useCallback(() => {
    navigation.navigate('NotificationDiffHub');
  }, [navigation]);

  const onPressHomeLayout39 = useCallback(() => {
    navigation.navigate('CompareHomeLayout39');
  }, [navigation]);

  return (
    <SceneScaffold
      title={t('scenes.transactionRecordsTitle')}
      subtitle={t('compare.hubSubtitle')}
      tabContentWaveBlockCount={1}
    >
      <View style={styles.list}>
        <EgDecorButton
          mode={mode}
          size="lg"
          label={t('compare.homeLayout39Entry')}
          onPress={onPressHomeLayout39}
          accessibilityLabel={t('compare.homeLayout39Entry')}
          testID="compare-entry-home-layout-39"
          style={styles.entryButton}
        />
        <EgDecorButton
          mode={mode}
          size="lg"
          label={t('compare.notificationDiffSelectEntry')}
          onPress={onPressNotificationDiff}
          accessibilityLabel={t('compare.notificationDiffSelectEntry')}
          testID="compare-entry-notification-diff"
          style={styles.entryButton}
        />
      </View>
    </SceneScaffold>
  );
}