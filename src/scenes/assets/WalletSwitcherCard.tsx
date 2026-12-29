import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgSymbol } from '@/eds/home-ui';
import { EgTag } from '@/eds/tag';
import { useThemeColors } from '@/hooks/useEffectiveTheme';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  walletSwitcherCardBalanceGapTop,
  WALLET_SWITCHER_CARD_SIG_ICON_STROKE_SCALE,
  walletSwitcherCardSigIconDisplayPx,
  walletSwitcherCardSubIconGap,
  walletSwitcherCardTitleIconNameGap,
  walletSwitcherCardTitleSubGap,
  walletSwitcherCardTitleTagGap,
} from '@/scenes/assets/walletSwitcherLayout';
import { SceneText } from '@/scenes/shared/SceneText';
import { SheetChooserCard } from '@/scenes/shared/SheetChooserCard';
import type { WalletSwitcherItem } from '@/store/useAssetsStore';
import { edsPx } from '@/utils/edsTheme';

const WALLET_BALANCE_MASK = '**********';

type WalletSwitcherCardProps = {
  wallet: WalletSwitcherItem;
  selected: boolean;
  balanceVisible: boolean;
  onSelect: () => void;
};

export function WalletSwitcherCard({
  wallet,
  selected,
  balanceVisible,
  onSelect,
}: WalletSwitcherCardProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { mode, spacing } = useEdsTheme();

  const sigLabel =
    wallet.sigKind === 'multisig'
      ? t('scenes.walletSigMultisig')
      : t('scenes.walletSigSinglesig');

  const balanceDisplay = balanceVisible ? wallet.balanceDisplay : WALLET_BALANCE_MASK;

  const titleIconNameGap = walletSwitcherCardTitleIconNameGap(spacing);
  const titleTagGap = walletSwitcherCardTitleTagGap(spacing);
  const titleSubGap = walletSwitcherCardTitleSubGap(spacing);
  const subIconGap = walletSwitcherCardSubIconGap(spacing);
  const balanceGapTop = walletSwitcherCardBalanceGapTop(spacing);
  const sigIconPx = walletSwitcherCardSigIconDisplayPx(spacing);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        textStack: {
          gap: titleSubGap,
        },
        titleRow: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
        },
        titleName: {
          flexShrink: 1,
          minWidth: 0,
          marginRight: titleTagGap,
        },
        titleLeadIcon: {
          marginRight: titleIconNameGap,
        },
        shardRow: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: subIconGap,
        },
        balance: {
          marginTop: balanceGapTop,
        },
      }),
    [balanceGapTop, subIconGap, titleIconNameGap, titleSubGap, titleTagGap],
  );

  return (
    <SheetChooserCard
      accessibilityLabel={`${wallet.name} ${sigLabel} ${balanceDisplay}`}
      onPress={onSelect}
      selected={selected}
    >
      <View style={styles.textStack}>
        <View style={styles.titleRow}>
          <View style={styles.titleLeadIcon}>
            <EgSymbol
              name="eds-wallet"
              mode={mode}
              displayPx={sigIconPx}
              strokeScaleToken={WALLET_SWITCHER_CARD_SIG_ICON_STROKE_SCALE}
              strokeColorToken="text-base-primary"
              accessibilityLabel=""
            />
          </View>
          <SceneText variant="bodySmallMedium" numberOfLines={2} style={styles.titleName}>
            {wallet.name}
          </SceneText>
          <EgTag
            family="system"
            variant="stroke-subtle"
            size="sm"
            rowAlign
            mode={mode}
            label={sigLabel}
            accessibilityLabel={sigLabel}
          />
        </View>
        <View style={styles.shardRow}>
          <SceneText
            variant="bodySmallSecondary"
            style={{
              color: String(
                wallet.shardSynced ? colors['material-decor'] : colors['text-base-tertiary'],
              ),
            }}
          >
            {t('scenes.walletSwitcherShard')}
          </SceneText>
          <EgSymbol
            name={wallet.shardSynced ? 'eds-enable-fill' : 'eds-close-circle-fill'}
            mode={mode}
            size="sm"
            displayPx={edsPx(spacing['symbol-sm'])}
            strokeColorToken={wallet.shardSynced ? 'status-success' : 'status-disable-base'}
            fillTone="primary"
            accessibilityLabel=""
          />
        </View>
      </View>
      <SceneText variant="bodyLargeStrong" style={styles.balance}>
        {balanceDisplay}
      </SceneText>
    </SheetChooserCard>
  );
}