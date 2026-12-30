import { useRef, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgDivider, EgSymbol } from '@/eds/home-ui';
import { EgDecorButton } from '@/eds/scene-buttons';
import { EgSheets, type EgSheetsDetent } from '@/eds/sheets';
import { EgTag } from '@/eds/tag';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  buildHomeTodoMinerFeeCustomQuote,
  defaultHomeTodoMinerFeeCustomDraft,
  formatHomeTodoMinerFeeQuoteLine,
  formatHomeTodoMinerFeeUsdApprox,
  resolveHomeTodoEvmPayment,
  resolveHomeTodoFixedMinerFeeQuote,
  resolveHomeTodoMinerFeeSpeedQuote,
  resolveHomeTodoMinerFeeSymbol,
  resolveHomeTodoTronMinerFee,
  type HomeTodoMinerFeeCustomDraft,
  type HomeTodoMinerFeeOption,
  type HomeTodoMinerFeeQuote,
} from '@/scenes/home/homeTodoMinerFee';
import { HomeTodoMinerFeeCustomSheet } from '@/scenes/home/miner-fee/HomeTodoMinerFeeCustomSheet';
import {
  HomeTodoMinerFeeFeedback,
  HomeTodoMinerFeePaymentCard,
  MinerFeeQuoteEstimateLine,
  MinerFeeQuoteSecondaryLine,
  HomeTodoMinerFeeSpeedOptions,
} from '@/scenes/home/miner-fee/HomeTodoMinerFeeParts';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import {
  SHEET_CHOOSER_ACTIONS_BLANK_COMPENSATION,
  sheetChooserCardGap,
} from '@/scenes/shared/sheetChooserCardLayout';
import { SceneText } from '@/scenes/shared/SceneText';
import type { HomeTodoItem } from '@/store';
import { edsNavContentGap, edsPx } from '@/utils/edsTheme';
import { formatTrimmedAmount } from '@/utils/formatTrimmedAmount';

type HomeTodoSignMinerFeeSheetProps = {
  visible: boolean;
  item: HomeTodoItem | null;
  onDismiss: () => void;
  onConfirm: (item: HomeTodoItem, minerFee: string) => void;
  onRecharge: () => void;
};

const ADAPTIVE_DETENTS: readonly EgSheetsDetent[] = ['adaptive'];
/**
 * 上下级切换时卡片外形由上级承载，上级裁切区只到自身最高档。
 * 自定义页（large）开合期间给上级补上 large，避免伸缩中顶部被裁掉。
 */
const ADAPTIVE_WITH_LARGE_DETENTS: readonly EgSheetsDetent[] = ['adaptive', 'large'];

type MinerFeeSelection = {
  option: HomeTodoMinerFeeOption;
  /** EVM 代付页 · 矿工费代付为可选项（勾选）；地址支付为跳转项，不入此状态。 */
  evmSponsoredOptionSelected: boolean;
  customDraft: HomeTodoMinerFeeCustomDraft;
  customQuote: HomeTodoMinerFeeQuote | null;
};

function initialSelection(item: HomeTodoItem): MinerFeeSelection {
  return {
    option: 'normal',
    evmSponsoredOptionSelected: true,
    customDraft: defaultHomeTodoMinerFeeCustomDraft(item),
    customQuote: null,
  };
}

/** 单签 · 点「签名」后叠下级 Sheet · 按网络选择矿工费。 */
export function HomeTodoSignMinerFeeSheet({
  visible,
  item,
  onDismiss,
  onConfirm,
  onRecharge,
}: HomeTodoSignMinerFeeSheetProps) {
  const lastItemRef = useRef(item);
  if (item) {
    lastItemRef.current = item;
  }
  const shownItem = item ?? lastItemRef.current;
  if (!shownItem) {
    return null;
  }
  return (
    <MinerFeeSheetContent
      key={shownItem.id}
      visible={visible && item != null}
      item={shownItem}
      onDismiss={onDismiss}
      onConfirm={onConfirm}
      onRecharge={onRecharge}
    />
  );
}

function MinerFeeSheetContent({
  visible,
  item,
  onDismiss,
  onConfirm,
  onRecharge,
}: Omit<HomeTodoSignMinerFeeSheetProps, 'item'> & { item: HomeTodoItem }) {
  const { t } = useTranslation();
  const { mode, spacing, typography } = useEdsTheme();
  const [selection, setSelection] = useState(() => initialSelection(item));
  const [addressVisible, setAddressVisible] = useState(false);
  const [customVisible, setCustomVisible] = useState(false);
  const [customMounted, setCustomMounted] = useState(false);
  const [infoVisible, setInfoVisible] = useState(false);
  const [presented, setPresented] = useState(visible);
  if (visible !== presented) {
    setPresented(visible);
    if (visible) {
      setSelection(initialSelection(item));
      setAddressVisible(false);
      setCustomVisible(false);
      setCustomMounted(false);
      setInfoVisible(false);
    }
  }

  const update = (patch: Partial<MinerFeeSelection>) =>
    setSelection((current) => ({ ...current, ...patch }));

  const network = item.minerFeeNetwork ?? 'evm';
  const sectionGap = edsPx(spacing['spacing-4']);
  const blockGap = edsPx(spacing['spacing-5']);
  const paymentCardGap = sheetChooserCardGap(spacing);
  /** DS 插槽顶距仅 chrome + spacing-1；补到全站导航底到内容 `spacing-4`。 */
  const sheetBodyPadTop = edsNavContentGap(spacing) - edsPx(spacing['spacing-1']);
  /**
   * 无底部 Action 时 adaptive 档会把底 padding 再算进高度，底空档变成左右的两倍。
   * 用负 `spacing-5` 抵消多出来的一截，使底边距回到与左右相同。
   */
  const sheetBodyPadBottomFix = -edsPx(spacing['spacing-5']);

  const commitMinerFee = (line: string | null) => {
    if (line != null) {
      onConfirm(item, line);
    }
  };

  const openCustomMinerFee = () => {
    setCustomMounted(true);
    setCustomVisible(true);
  };

  const pickSpeedOption = (option: HomeTodoMinerFeeOption) => {
    if (option === 'custom') {
      if (selection.customQuote) {
        update({ option: 'custom' });
        commitMinerFee(formatHomeTodoMinerFeeQuoteLine(selection.customQuote));
        return;
      }
      openCustomMinerFee();
      return;
    }
    update({ option });
    const quote = resolveHomeTodoMinerFeeSpeedQuote(item, option);
    commitMinerFee(formatHomeTodoMinerFeeQuoteLine(quote));
  };

  const selectAddressSpeedOption = (option: HomeTodoMinerFeeOption) => {
    if (option === 'custom' && !selection.customQuote) {
      openCustomMinerFee();
      return;
    }
    update({ option });
  };

  const resolveSelectionSpeedLine = (): string | null => {
    if (selection.option === 'custom') {
      return selection.customQuote
        ? formatHomeTodoMinerFeeQuoteLine(selection.customQuote)
        : null;
    }
    return formatHomeTodoMinerFeeQuoteLine(
      resolveHomeTodoMinerFeeSpeedQuote(item, selection.option),
    );
  };

  const speedOptions = (
    <HomeTodoMinerFeeSpeedOptions
      item={item}
      selected={selection.option}
      customQuote={selection.customQuote}
      onSelect={pickSpeedOption}
      onOpenCustom={openCustomMinerFee}
    />
  );

  const addressSpeedOptions = (
    <HomeTodoMinerFeeSpeedOptions
      item={item}
      selected={selection.option}
      customQuote={selection.customQuote}
      onSelect={selectAddressSpeedOption}
      onOpenCustom={openCustomMinerFee}
    />
  );

  const addressConfirmLine = resolveSelectionSpeedLine();
  const renderConfirm = (line: string | null, testID: string) => (
    <EgDecorButton
      label={t('home.todoConfirmOk')}
      mode={mode}
      size="lg"
      figmaType="primary"
      disabled={line == null}
      onPress={() => commitMinerFee(line)}
      style={{ alignSelf: 'stretch', width: '100%' }}
      testID={testID}
    />
  );

  const payment = resolveHomeTodoEvmPayment(item);
  const evmSponsored = network === 'evm' && payment.sponsoredEnabled;

  let body: ReactNode;
  let confirmLine: string | null = null;
  let showMainActions = false;
  let mainSheetActions: ReactNode | undefined;

  if (evmSponsored) {
    const sponsoredLine = formatHomeTodoMinerFeeQuoteLine(payment.sponsoredQuote);
    const recommended = t('home.minerFeeRecommended');
    const sponsoredOk = !payment.gasBalanceInsufficient;
    const sponsoredOptionSelected = selection.evmSponsoredOptionSelected;
    const confirmEnabled = sponsoredOptionSelected && sponsoredOk;

    showMainActions = true;
    mainSheetActions = (
      <EgDecorButton
        label={t('home.todoConfirmOk')}
        mode={mode}
        size="lg"
        figmaType="primary"
        disabled={!confirmEnabled}
        onPress={() => {
          if (sponsoredOk) {
            commitMinerFee(sponsoredLine);
          }
        }}
        style={{ alignSelf: 'stretch', width: '100%' }}
        testID="home-todo-sign-miner-fee-confirm"
      />
    );

    body = (
      <View style={{ alignSelf: 'stretch', gap: paymentCardGap }}>
        <View style={{ gap: edsPx(spacing['spacing-2']) }}>
          <HomeTodoMinerFeePaymentCard
            title={t('home.minerFeeSponsored')}
            titleDescriptionGap="loose"
            tag={
              <EgTag
                family="colorful"
                colorfulStyle="lime"
                size="sm"
                rowAlign
                mode={mode}
                label={recommended}
                accessibilityLabel={recommended}
              />
            }
            description={t('home.minerFeeEvmSponsoredDesc', {
              symbol: resolveHomeTodoMinerFeeSymbol(item),
            })}
            footer={<MinerFeeQuoteEstimateLine quote={payment.sponsoredQuote} />}
            selected={sponsoredOptionSelected}
            onPress={() => update({ evmSponsoredOptionSelected: true })}
            testID="home-todo-miner-fee-sponsored"
          />
          {payment.gasBalanceInsufficient ? (
            <HomeTodoMinerFeeFeedback
              tone="danger"
              text={t('home.minerFeeGasInsufficient')}
              onRecharge={onRecharge}
            />
          ) : null}
        </View>
        <HomeTodoMinerFeePaymentCard
          title={t('home.minerFeeAddressPayment')}
          description={t('home.minerFeeAddressPaymentDesc')}
          onPress={() => setAddressVisible(true)}
          testID="home-todo-miner-fee-address"
        />
      </View>
    );
  } else if (network === 'evm' || network === 'bitcoin') {
    body = speedOptions;
  } else if (network === 'tron') {
    const tron = resolveHomeTodoTronMinerFee(item);
    const bandwidth = t('home.minerFeeTronBandwidth');
    const energy = t('home.minerFeeTronEnergy');
    const save = t('home.minerFeeTronSave');
    const costLine = `${t('home.minerFeeTronEstimatedCost')}${tron.estimatedUsd}`;

    confirmLine = tron.teamBalanceInsufficient ? null : costLine;
    showMainActions = true;

    body = (
      <View style={{ alignSelf: 'stretch', gap: blockGap }}>
        <View style={{ gap: sectionGap }}>
          <View style={{ gap: edsPx(spacing['spacing-2']) }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: edsPx(spacing['spacing-2']),
              }}
            >
              <SceneText variant="bodySmallSecondary">{t('home.minerFeeTronResourcesTitle')}</SceneText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('home.minerFeeTronResourcesInfo')}
                hitSlop={edsPx(spacing['spacing-2'])}
                onPress={() => setInfoVisible(true)}
                testID="home-todo-miner-fee-tron-info"
              >
                <EgSymbol
                  name="eds-information"
                  mode={mode}
                  size="sm"
                  strokeColorToken="text-base-secondary"
                  accessibilityLabel=""
                />
              </Pressable>
            </View>
            <SceneText variant="bodyMedium">
              {`${tron.bandwidth} ${bandwidth} + ${tron.energy} ${energy}`}
            </SceneText>
          </View>
          <View style={{ gap: edsPx(spacing['spacing-2']) }}>
            <SceneText variant="bodySmallSecondary">{t('home.minerFeeTronAvailableTitle')}</SceneText>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: edsPx(spacing['spacing-2']),
              }}
            >
              <SceneText variant="bodyMedium">{`${tron.availableEnergy} ${energy}`}</SceneText>
              <EgDivider
                mode={mode}
                orientation="vertical"
                length={edsPx(typography['line-height-body-medium'])}
              />
              <SceneText variant="bodyMedium">{`${tron.availableBandwidth} ${bandwidth}`}</SceneText>
            </View>
          </View>
          {tron.activationExtraTrx > 0 ? (
            <HomeTodoMinerFeeFeedback
              tone="notes"
              text={t('home.minerFeeTronActivationNote', {
                trx: formatTrimmedAmount(tron.activationExtraTrx),
              })}
            />
          ) : null}
        </View>
        <EgDivider mode={mode} />
        <View style={{ gap: edsPx(spacing['spacing-3']) }}>
          <SceneText variant="bodySmallMedium">{t('home.minerFeePaymentMode')}</SceneText>
          <HomeTodoMinerFeePaymentCard
            title={t('home.minerFeeSponsored')}
            titleDescriptionGap="loose"
            tag={
              <EgTag
                family="colorful"
                colorfulStyle="coral"
                size="sm"
                rowAlign
                mode={mode}
                label={save}
                accessibilityLabel={save}
              />
            }
            description={t('home.minerFeeTronProviderNote')}
            footer={
              <SceneText variant="bodySmallMedium">
                {costLine}{' '}
                <SceneText
                  variant="bodySmallTertiary"
                  style={{ textDecorationLine: 'line-through' }}
                >
                  {tron.originalUsd}
                </SceneText>
              </SceneText>
            }
            onPress={() => {
              if (!tron.teamBalanceInsufficient) {
                commitMinerFee(costLine);
              }
            }}
            testID="home-todo-miner-fee-tron-sponsored"
          />
          {tron.teamBalanceInsufficient ? (
            <HomeTodoMinerFeeFeedback
              tone="danger"
              text={t('home.minerFeeTronTeamInsufficient')}
              onRecharge={onRecharge}
            />
          ) : null}
        </View>
      </View>
    );
  } else {
    const quote = resolveHomeTodoFixedMinerFeeQuote(item);
    confirmLine = formatHomeTodoMinerFeeQuoteLine(quote);
    showMainActions = true;
    body = (
      <View style={{ alignSelf: 'stretch', gap: edsPx(spacing['spacing-05']) }}>
        <SceneText variant="bodyLarge">{quote.crypto}</SceneText>
        <SceneText variant="bodySmallSecondary">{formatHomeTodoMinerFeeUsdApprox(quote)}</SceneText>
      </View>
    );
  }

  return (
    <>
      <EgSheets
        visible={visible}
        onDismiss={onDismiss}
        mode={mode}
        {...cregisEgSheetsScrollEdgeProps}
        title={t('home.multiSignMinerFee')}
        showTitle
        showRight={false}
        detents={!evmSponsored && customMounted ? ADAPTIVE_WITH_LARGE_DETENTS : ADAPTIVE_DETENTS}
        initialDetent="adaptive"
        dismissible
        testID="home-todo-sign-miner-fee-sheet"
        actions={
          mainSheetActions ??
          (showMainActions
            ? renderConfirm(confirmLine, 'home-todo-sign-miner-fee-confirm')
            : undefined)
        }
        showActions={showMainActions}
        actionsBlankCompensation={
          showMainActions ? SHEET_CHOOSER_ACTIONS_BLANK_COMPENSATION : undefined
        }
      >
        <View
          style={{
            alignSelf: 'stretch',
            paddingTop: sheetBodyPadTop,
            marginBottom: showMainActions ? 0 : sheetBodyPadBottomFix,
          }}
        >
          {body}
        </View>
      </EgSheets>
      {evmSponsored ? (
        <EgSheets
          visible={visible && addressVisible}
          onDismiss={() => setAddressVisible(false)}
          mode={mode}
          {...cregisEgSheetsScrollEdgeProps}
          title={t('home.minerFeeAddressPayment')}
          showTitle
          showRight={false}
          detents={customMounted ? ADAPTIVE_WITH_LARGE_DETENTS : ADAPTIVE_DETENTS}
          initialDetent="adaptive"
          dismissible
          testID="home-todo-miner-fee-address-sheet"
          actions={renderConfirm(addressConfirmLine, 'home-todo-miner-fee-address-confirm')}
          showActions
          actionsBlankCompensation={SHEET_CHOOSER_ACTIONS_BLANK_COMPENSATION}
        >
          <View
            style={{
              alignSelf: 'stretch',
              paddingTop: sheetBodyPadTop,
            }}
          >
            {addressSpeedOptions}
          </View>
        </EgSheets>
      ) : null}
      {network === 'evm' || network === 'bitcoin' ? (
        <HomeTodoMinerFeeCustomSheet
          visible={visible && customVisible}
          item={item}
          draft={selection.customDraft}
          onDismiss={() => {
            setCustomVisible(false);
            setCustomMounted(false);
          }}
          onSave={(customDraft) => {
            const customQuote = buildHomeTodoMinerFeeCustomQuote(item, customDraft);
            update({
              customDraft,
              customQuote,
              option: 'custom',
            });
            setCustomVisible(false);
            if (addressVisible) {
              return;
            }
            setCustomMounted(false);
            commitMinerFee(formatHomeTodoMinerFeeQuoteLine(customQuote));
          }}
        />
      ) : null}
      {network === 'tron' ? (
        <EgSheets
          visible={visible && infoVisible}
          onDismiss={() => setInfoVisible(false)}
          mode={mode}
          {...cregisEgSheetsScrollEdgeProps}
          title={t('home.minerFeeTronResourcesInfo')}
          showTitle
          showRight={false}
          detents={['adaptive']}
          initialDetent="adaptive"
          dismissible
          showActions={false}
          testID="home-todo-miner-fee-tron-info-sheet"
        >
          <View
            style={{
              alignSelf: 'stretch',
              gap: sectionGap,
              paddingTop: sheetBodyPadTop,
              marginBottom: sheetBodyPadBottomFix,
            }}
          >
            <SceneText variant="bodyMediumStrong">{t('home.minerFeeTronInfoLead')}</SceneText>
            <View style={{ gap: edsPx(spacing['spacing-1']) }}>
              <SceneText variant="bodySmallMedium">{t('home.minerFeeTronInfoBandwidthLabel')}</SceneText>
              <SceneText variant="bodySmallSecondary">{t('home.minerFeeTronInfoBandwidthBody')}</SceneText>
            </View>
            <View style={{ gap: edsPx(spacing['spacing-1']) }}>
              <SceneText variant="bodySmallMedium">{t('home.minerFeeTronInfoEnergyLabel')}</SceneText>
              <SceneText variant="bodySmallSecondary">{t('home.minerFeeTronInfoEnergyBody')}</SceneText>
              <SceneText variant="bodySmallTertiary">{t('home.minerFeeTronInfoFootnote')}</SceneText>
            </View>
          </View>
        </EgSheets>
      ) : null}
    </>
  );
}
