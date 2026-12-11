import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import {
  EgDataList,
  EgDataListPrimaryRow,
  EgDataListRow,
  EgDataListSubText,
} from '@/eds/data-list';
import { EgSymbol } from '@/eds/home-ui';
import { EgSearch } from '@/eds/search';
import { EgTag } from '@/eds/tag';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { useAddressAddFlow } from '@/scenes/address-book/addressAddFlow';
import {
  ADDRESS_TOKEN_CHOICES,
  type AddressTokenChoice,
} from '@/scenes/address-book/addressTokenChoices';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import { egDataListGraphicSlotPx } from '@/scenes/shared/egDataListGraphicMetrics';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

function TokenChoiceLead({ choice }: { choice: AddressTokenChoice }) {
  const { mode, spacing, colors } = useEdsTheme();
  const slot = egDataListGraphicSlotPx(spacing, 'md');

  if (!choice.cryptoSymbol) {
    return (
      <View
        style={{
          width: slot,
          height: slot,
          borderRadius: edsPx(spacing['radius-full']),
          backgroundColor: String(colors['material-card-shallow']),
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <SceneText variant="bodySemibold">{choice.symbol.slice(0, 1)}</SceneText>
      </View>
    );
  }

  return (
    <EgSymbol
      name={choice.cryptoSymbol}
      mode={mode}
      displayPx={slot}
      accessibilityLabel={choice.symbol}
    />
  );
}

function TokenChoiceRow({
  choice,
  onPress,
}: {
  choice: AddressTokenChoice;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const layout = useMemo(() => {
    const base = getDataListRowLayout(spacing);
    return { ...base, marginH: 0, padH: 0 };
  }, [spacing]);
  const multichainLabel = t('scenes.walletMultichain');

  return (
    <EgDataListRow
      mode={mode}
      axis="row"
      layout={layout}
      gap={layout.contentGap}
      accessibilityLabel={`${choice.symbol} ${choice.subtitle}`}
      onPress={onPress}
    >
      <TokenChoiceLead choice={choice} />
      <View style={{ flex: 1, minWidth: 0, gap: layout.titleSubGap }}>
        <EgDataListPrimaryRow
          mode={mode}
          weight="heavy"
          tag={
            choice.multichain ? (
              <EgTag
                family="system"
                variant="subtle"
                size="sm"
                rowAlign
                mode={mode}
                label={multichainLabel}
                accessibilityLabel={multichainLabel}
              />
            ) : undefined
          }
        >
          {choice.symbol}
        </EgDataListPrimaryRow>
        <EgDataListSubText mode={mode} segmentA={choice.subtitle} segmentB="" />
      </View>
    </EgDataListRow>
  );
}

export function AddressTokenSelectScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const selectToken = useAddressAddFlow((state) => state.selectToken);
  const { mode, spacing } = useEdsTheme();
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const choices = ADDRESS_TOKEN_CHOICES.filter((choice) => {
    if (!needle) return true;
    return (
      choice.symbol.toLowerCase().includes(needle) ||
      choice.subtitle.toLowerCase().includes(needle)
    );
  });

  return (
    <SceneScaffold
      title={t('home.addressSelectToken')}
      showNavBack
      pinnedHeader={
        <EgSearch
          mode={mode}
          value={query}
          onChangeText={setQuery}
          placeholder={t('team.searchPlaceholder')}
          accessibilityLabel={t('team.searchPlaceholder')}
          testID="address-token-search"
          style={{ marginTop: 0, marginBottom: 0, marginRight: 0 }}
        />
      }
    >
      <EgDataList sceneContentInset={0} accessibilityLabel={t('home.addressSelectToken')}>
        {choices.map((choice) => (
          <TokenChoiceRow
            key={choice.id}
            choice={choice}
            onPress={() => {
              selectToken(choice);
              navigation.navigate('AddressEntry');
            }}
          />
        ))}
      </EgDataList>
    </SceneScaffold>
  );
}
