import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgDataList, EgDataListPrimaryRow, EgDataListRow, EgDataListSubText } from '@/eds/data-list';
import { EgSymbol } from '@/eds/home-ui';
import { EgInput } from '@/eds/input';
import { EgDecorButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { EgTag } from '@/eds/tag';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  ADDRESS_TOKEN_CHOICES,
  type AddressTokenChoice,
} from '@/scenes/address-book/addressTokenChoices';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsCryptoSymbolForCurrency } from '@/utils/edsCryptoSymbol';
import { edsPx } from '@/utils/edsTheme';

const ALIAS_MAX = 20;

function fieldExtra(extra: object) {
  return extra as object;
}

function TokenLead({ choice }: { choice: AddressTokenChoice }) {
  const { mode, spacing, colors } = useEdsTheme();
  const slot = edsPx(spacing['avatar-md']);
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

export function AddressEditSheet({
  visible,
  pickingToken,
  alias,
  address,
  currency,
  onChangeAlias,
  onChangeAddress,
  onDismiss,
  onConfirm,
  onPickToken,
  onBackToken,
  onSelectToken,
}: {
  visible: boolean;
  pickingToken: boolean;
  alias: string;
  address: string;
  currency: string;
  onChangeAlias: (value: string) => void;
  onChangeAddress: (value: string) => void;
  onDismiss: () => void;
  onConfirm: () => void;
  onPickToken: () => void;
  onBackToken: () => void;
  onSelectToken: (choice: AddressTokenChoice) => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const layout = getDataListRowLayout(spacing);
  const placeholder = t('profile.identityPhonePlaceholder');
  const confirmLabel = t('profile.identitySentConfirm');
  const addressLabel = t('home.whitelistFilterAddress');
  const cryptoSymbol = edsCryptoSymbolForCurrency(currency);
  const iconPx = edsPx(spacing['symbol-md']);
  const lead: ReactNode = cryptoSymbol ? (
    <EgSymbol name={cryptoSymbol} mode={mode} displayPx={iconPx} accessibilityLabel={currency} />
  ) : (
    <SceneText variant="bodySemibold">{currency.slice(0, 1)}</SceneText>
  );
  const scan: ReactNode = (
    <EgSymbol
      name="eds-scan-code"
      mode={mode}
      size="sm"
      strokeColorToken="text-base-tertiary"
      accessibilityLabel={addressLabel}
    />
  );

  if (!visible) {
    return null;
  }

  return (
    <EgSheets
      visible
      onDismiss={onDismiss}
      mode={mode}
      detents={['adaptive']}
      initialDetent="adaptive"
      title={pickingToken ? t('home.addressSelectToken') : t('home.addressEditTitle')}
      showTitle
      showLeft={pickingToken}
      onBack={onBackToken}
      showActions={!pickingToken}
      dismissible
      {...cregisEgSheetsScrollEdgeProps}
      testID="address-edit-sheet"
      actions={
        <EgDecorButton
          label={confirmLabel}
          mode={mode}
          size="lg"
          figmaType="primary"
          disabled={alias.trim().length === 0}
          accessibilityLabel={confirmLabel}
          onPress={onConfirm}
          style={{ alignSelf: 'stretch' }}
        />
      }
    >
      {pickingToken ? (
        <EgDataList sceneContentInset={0} accessibilityLabel={t('home.addressSelectToken')}>
          {ADDRESS_TOKEN_CHOICES.map((choice) => (
            <EgDataListRow
              key={choice.id}
              mode={mode}
              axis="row"
              layout={{ ...layout, marginH: 0, padH: 0 }}
              gap={layout.contentGap}
              accessibilityLabel={`${choice.symbol} ${choice.subtitle}`}
              onPress={() => onSelectToken(choice)}
            >
              <TokenLead choice={choice} />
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
                        label={t('scenes.walletMultichain')}
                        accessibilityLabel={t('scenes.walletMultichain')}
                      />
                    ) : undefined
                  }
                >
                  {choice.symbol}
                </EgDataListPrimaryRow>
                <EgDataListSubText mode={mode} segmentA={choice.subtitle} segmentB="" />
              </View>
            </EgDataListRow>
          ))}
        </EgDataList>
      ) : (
        <View style={{ gap: edsPx(spacing['spacing-4']) }}>
          <EgInput
            {...fieldExtra({
              kind: 'menu',
              showChevron: true,
              leading: lead,
              onPress: onPickToken,
            })}
            mode={mode}
            value={currency}
            showClear={false}
            accessibilityLabel={t('home.whitelistFilterToken')}
          />
          <EgInput
            mode={mode}
            value={alias}
            placeholder={placeholder}
            showClear={false}
            accessibilityLabel={t('home.whitelistFilterAlias')}
            onChangeText={(value) => onChangeAlias(value.slice(0, ALIAS_MAX))}
          />
          <EgInput
            {...fieldExtra({ trailing: scan })}
            mode={mode}
            value={address}
            placeholder={placeholder}
            showClear={false}
            accessibilityLabel={addressLabel}
            onChangeText={onChangeAddress}
          />
        </View>
      )}
    </EgSheets>
  );
}
