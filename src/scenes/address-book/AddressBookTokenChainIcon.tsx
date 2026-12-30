import { View } from 'react-native';

import { EgSymbol } from '@/eds/home-ui';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsCryptoSymbolForNetwork } from '@/scenes/address-book/addressBookNetworkSymbol';
import { edsPx } from '@/utils/edsTheme';

/** 币种圆标右下叠链标，对齐网络列表参考稿。 */
export function AddressBookTokenChainIcon({
  tokenSymbol,
  network,
  tokenName,
}: {
  tokenSymbol: string;
  network: string;
  tokenName: string;
}) {
  const { mode, spacing, colors } = useEdsTheme();
  const tokenPx = edsPx(spacing['avatar-md']);
  const chainPx = edsPx(spacing['symbol-sm']);
  const ringPx = edsPx(spacing['spacing-1']);
  const badgePx = chainPx + ringPx;
  const chainSymbol = edsCryptoSymbolForNetwork(network);

  return (
    <View style={{ width: tokenPx, height: tokenPx }}>
      <EgSymbol
        name={tokenSymbol}
        mode={mode}
        displayPx={tokenPx}
        accessibilityLabel={tokenName}
      />
      {chainSymbol ? (
        <View
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: badgePx,
            height: badgePx,
            borderRadius: edsPx(spacing['radius-full']),
            backgroundColor: String(colors['box-page']),
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <EgSymbol
            name={chainSymbol}
            mode={mode}
            displayPx={chainPx}
            accessibilityLabel={network}
          />
        </View>
      ) : null}
    </View>
  );
}
