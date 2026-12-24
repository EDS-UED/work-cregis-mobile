import { View } from 'react-native';

import { WalletCryptoListLead } from '@/scenes/assets/WalletCryptoListLead';
import { TeamCenterDetailDataListRow } from '@/scenes/team/detail/TeamCenterDetailDataListRow';
import {
  formatWalletAssetQuantityDisplay,
  formatWalletAssetUsdDisplay,
} from '@/scenes/assets/walletBalanceDisplay';
import { SceneText } from '@/scenes/shared/SceneText';
import type { WalletAssetItem } from '@/store/useAssetsStore';

type WalletAssetRowProps = {
  item: WalletAssetItem;
  balanceVisible: boolean;
  onPress?: () => void;
};

export function WalletAssetRow({
  item,
  balanceVisible,
  onPress,
}: WalletAssetRowProps) {
  const amountSegment = formatWalletAssetQuantityDisplay(item, balanceVisible);
  const usdDisplay = formatWalletAssetUsdDisplay(item, balanceVisible);
  const handlePress = onPress ?? (() => undefined);

  return (
    <TeamCenterDetailDataListRow
      accessibilityLabel={`${item.symbol} ${amountSegment} ${usdDisplay}`.trim()}
      primary={item.symbol}
      subSegmentA={amountSegment}
      lead={<WalletCryptoListLead currency={item.symbol} />}
      trailing={null}
      amountSlot={
        <View style={{ justifyContent: 'center' }}>
          <SceneText variant="bodySemibold" accessibilityLabel={usdDisplay}>
            {usdDisplay}
          </SceneText>
        </View>
      }
      onPress={handlePress}
    />
  );
}
