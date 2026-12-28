import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgDataList, EgDataListRow } from '@/eds/data-list';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';
import { formatDisplayCryptoAmount } from '@/utils/formatTrimmedAmount';
import { mpcNetworkLabel } from '@/utils/mpcNetworkLabel';

type MultiSignTxInfoProps = {
  amount: string;
  currency: string;
  businessType?: 'paymentRequest' | 'withdrawal';
  initiatorName?: string;
  senderAddress: string;
  recipientAddress: string;
  minerFee?: string;
  mpcNetwork?: string;
};

function TxInfoRow({ label, value }: { label: string; value: string }) {
  const { mode, spacing } = useEdsTheme();
  const layout = getDataListRowLayout(spacing);

  return (
    <EgDataListRow
      mode={mode}
      layout={layout}
      axis="row"
      gap={edsPx(spacing['spacing-3'])}
      accessibilityLabel={label}
    >
      <SceneText variant="bodyMediumStrong" style={{ flexShrink: 0 }}>
        {label}
      </SceneText>
      <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-end' }}>
        <SceneText variant="body" style={{ textAlign: 'right' }}>
          {value}
        </SceneText>
      </View>
    </EgDataListRow>
  );
}

/** 多签交易信息 · `EgDataList` 标签行。 */
export function MultiSignTxInfo({
  amount,
  currency,
  businessType,
  initiatorName,
  senderAddress,
  recipientAddress,
  minerFee,
  mpcNetwork,
}: MultiSignTxInfoProps) {
  const { t } = useTranslation();
  const { spacing } = useEdsTheme();
  const businessLabel =
    businessType === 'withdrawal'
      ? t('home.todoSheetBusinessWithdrawal')
      : businessType === 'paymentRequest'
        ? t('home.todoSheetBusinessPaymentRequest')
        : null;

  return (
    <EgDataList rowGap={edsPx(spacing['spacing-0'])}>
      <TxInfoRow
        label={t('home.multiSignAmount')}
        value={`${formatDisplayCryptoAmount(amount)} ${currency}`}
      />
      {businessLabel ? <TxInfoRow label={t('home.todoSheetBusiness')} value={businessLabel} /> : null}
      {initiatorName ? <TxInfoRow label={t('home.multiSignInitiator')} value={initiatorName} /> : null}
      <TxInfoRow label={t('home.todoSheetSender')} value={senderAddress} />
      <TxInfoRow label={t('home.todoSheetReceiverParty')} value={recipientAddress} />
      {minerFee ? <TxInfoRow label={t('home.multiSignMinerFee')} value={minerFee} /> : null}
      {mpcNetwork ? (
        <TxInfoRow label={t('home.multiSignMpc')} value={mpcNetworkLabel(mpcNetwork, t)} />
      ) : null}
    </EgDataList>
  );
}
