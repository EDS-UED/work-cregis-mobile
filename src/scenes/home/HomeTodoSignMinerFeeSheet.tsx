import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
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
import {
  HomeTodoMinerFeeCustomActions,
  HomeTodoMinerFeeCustomStackPage,
} from '@/scenes/home/miner-fee/HomeTodoMinerFeeCustomSheet';
import {
  HomeTodoMinerFeeSheetStackHost,
  type MinerFeeSheetStackNav,
  type MinerFeeSheetStackTop,
} from '@/scenes/home/miner-fee/HomeTodoMinerFeeSheetStack';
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
const ADAPTIVE_LARGE_DETENTS: readonly EgSheetsDetent[] = ['adaptive', 'large'];
/** 壳内 Stack 推入自定义页后，先维持上一页档位高度，再升到 Lg。 */
const MINER_FEE_CUSTOM_MATCH_PREV_DETENT_MS = 360;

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

/** 单签 · Nested 叠在待办详情 EgSheets 上 · 壳内 Stack `pushPage` 进地址付/自定义。 */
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
  const [stackKeys, setStackKeys] = useState<MinerFeeSheetStackTop[]>([]);
  const stackTop: MinerFeeSheetStackTop = stackKeys[stackKeys.length - 1] ?? 'main';
  const stackDepthRef = useRef(0);
  const [customFormLive, setCustomFormLive] = useState(() =>
    defaultHomeTodoMinerFeeCustomDraft(item),
  );
  const sheetNavRef = useRef<{ popPage: () => void } | null>(null);
  const stackWasAddressRef = useRef(false);
  const [customDetentTarget, setCustomDetentTarget] = useState<EgSheetsDetent | null>(null);
  const [customInputReady, setCustomInputReady] = useState(false);
  useEffect(() => {
    if (!visible) {
      setStackKeys([]);
      stackDepthRef.current = 0;
      setCustomDetentTarget(null);
      setCustomInputReady(false);
      return;
    }
    setSelection(initialSelection(item));
    setStackKeys([]);
    stackDepthRef.current = 0;
    setCustomFormLive(defaultHomeTodoMinerFeeCustomDraft(item));
    stackWasAddressRef.current = false;
    setCustomDetentTarget(null);
    setCustomInputReady(false);
  }, [visible, item]);

  useEffect(() => {
    if (stackTop !== 'custom') {
      setCustomDetentTarget(null);
      setCustomInputReady(false);
      return;
    }
    setCustomDetentTarget(null);
    setCustomInputReady(false);
    const matchTimer = setTimeout(() => {
      setCustomDetentTarget('large');
    }, MINER_FEE_CUSTOM_MATCH_PREV_DETENT_MS);
    return () => clearTimeout(matchTimer);
  }, [stackTop]);

  useEffect(() => {
    if (stackTop !== 'custom' || customDetentTarget !== 'large') {
      return;
    }
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setCustomInputReady(true));
    });
    const fallback = setTimeout(() => setCustomInputReady(true), 480);
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      clearTimeout(fallback);
    };
  }, [customDetentTarget, stackTop]);

  const onPushStack = useCallback((top: MinerFeeSheetStackTop) => {
    setStackKeys((keys) => [...keys, top]);
  }, []);

  const onStackDepthChange = useCallback((depth: number) => {
    if (depth < stackDepthRef.current) {
      setStackKeys((keys) => keys.slice(0, depth));
    }
    stackDepthRef.current = depth;
  }, []);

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

  const primeCustomForm = useCallback(() => {
    setCustomFormLive(selection.customDraft);
  }, [selection.customDraft]);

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

  let confirmLine: string | null = null;
  let showMainActions = false;
  let mainSheetActions: ReactNode | undefined;

  const renderSheetBody = (nav: MinerFeeSheetStackNav) => {
  let body: ReactNode;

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
        <MinerFeeAddressPaymentEntry
          title={t('home.minerFeeAddressPayment')}
          description={t('home.minerFeeAddressPaymentDesc')}
          onPress={nav.openAddress}
        />
      </View>
    );
  } else if (network === 'evm' || network === 'bitcoin') {
    body = (
      <MinerFeeSpeedOptionsRoot
        item={item}
        selected={selection.option}
        customQuote={selection.customQuote}
        addressFlow={false}
        primeCustomForm={primeCustomForm}
        onOpenCustom={nav.openCustom}
        onBeforeOpenCustom={(fromAddress) => {
          stackWasAddressRef.current = fromAddress;
        }}
        onUpdateOption={(option) => update({ option })}
        onCommitLine={(line) => commitMinerFee(line)}
      />
    );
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
              <MinerFeeTronInfoTrigger
                accessibilityLabel={t('home.minerFeeTronResourcesInfo')}
                testID="home-todo-miner-fee-tron-info"
                onPress={nav.openTronInfo}
              />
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

  return body;
  };

  /** 底栏 / 档位依赖正文分支里算出的 confirmLine · showMainActions，先跑一遍。 */
  renderSheetBody({
    openAddress: () => {},
    openCustom: () => {},
    openTronInfo: () => {},
  });

  const canUseCustomPage = network === 'evm' || network === 'bitcoin';
  const sheetDetents =
    canUseCustomPage || evmSponsored || stackTop === 'custom'
      ? ADAPTIVE_LARGE_DETENTS
      : ADAPTIVE_DETENTS;
  const sheetInitialDetent: EgSheetsDetent = 'adaptive';
  const customLargeActive = stackTop === 'custom' && customDetentTarget === 'large';

  const handleSaveCustom = (customDraft: HomeTodoMinerFeeCustomDraft) => {
    const customQuote = buildHomeTodoMinerFeeCustomQuote(item, customDraft);
    update({
      customDraft,
      customQuote,
      option: 'custom',
    });
    sheetNavRef.current?.popPage();
    if (stackWasAddressRef.current) {
      stackWasAddressRef.current = false;
      return;
    }
    commitMinerFee(formatHomeTodoMinerFeeQuoteLine(customQuote));
  };

  const pagePad = useCallback(
    (child: ReactNode) => <View style={{ alignSelf: 'stretch' }}>{child}</View>,
    [],
  );

  const bindSheetNavigation = useCallback((nav: { popPage: () => void }) => {
    sheetNavRef.current = nav;
  }, []);

  const stackActions =
    stackTop === 'custom'
      ? (
          <HomeTodoMinerFeeCustomActions
            form={customFormLive}
            item={item}
            onCancel={() => {
              Keyboard.dismiss();
              sheetNavRef.current?.popPage();
            }}
            onSave={handleSaveCustom}
          />
        )
      : stackTop === 'address'
        ? renderConfirm(addressConfirmLine, 'home-todo-miner-fee-address-confirm')
        : stackTop === 'tron-info'
          ? undefined
          : mainSheetActions ?? (showMainActions
              ? renderConfirm(confirmLine, 'home-todo-sign-miner-fee-confirm')
              : undefined);

  const stackShowActions =
    stackTop === 'custom' ||
    stackTop === 'address' ||
    (stackTop === 'main' && showMainActions);

  const tronInfoBody = (
    <View
      style={{
        alignSelf: 'stretch',
        gap: sectionGap,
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
  );

  const stackHost = (
    <HomeTodoMinerFeeSheetStackHost
        sheetVisible={visible}
        onPushStack={onPushStack}
        onStackDepthChange={onStackDepthChange}
        sheetBodyPadTop={sheetBodyPadTop}
        pagePad={pagePad}
        onBindNavigation={bindSheetNavigation}
        renderRoot={(nav) => (
          <View style={{ marginBottom: stackTop === 'main' && showMainActions ? 0 : stackTop === 'main' ? sheetBodyPadBottomFix : 0 }}>
            {renderSheetBody(nav)}
          </View>
        )}
        pages={{
          address: evmSponsored
            ? {
                title: t('home.minerFeeAddressPayment'),
                render: (nav) => (
                  <MinerFeeSpeedOptionsRoot
                    item={item}
                    selected={selection.option}
                    customQuote={selection.customQuote}
                    addressFlow
                    primeCustomForm={primeCustomForm}
                    onOpenCustom={nav.openCustom}
                    onBeforeOpenCustom={() => {
                      stackWasAddressRef.current = true;
                    }}
                    onUpdateOption={(option) => update({ option })}
                    onCommitLine={(line) => commitMinerFee(line)}
                  />
                ),
              }
            : undefined,
          custom: canUseCustomPage
            ? {
                title: t('home.customize'),
                render: () => (
                  <HomeTodoMinerFeeCustomStackPage
                    visible={visible}
                    inputEnabled={customInputReady}
                    item={item}
                    initialDraft={selection.customDraft}
                    onFormChange={setCustomFormLive}
                  />
                ),
              }
            : undefined,
          tronInfo:
            network === 'tron'
              ? {
                  title: t('home.minerFeeTronResourcesInfo'),
                  render: () => tronInfoBody,
                }
              : undefined,
        }}
      />
  );

  return (
    <EgSheets
      visible={visible}
      onDismiss={onDismiss}
      mode={mode}
      {...cregisEgSheetsScrollEdgeProps}
      dismissible
      title={t('home.multiSignMinerFee')}
      showTitle
      showRight={false}
      detents={sheetDetents}
      initialDetent={sheetInitialDetent}
      detent={
        stackTop === 'custom' && customDetentTarget != null ? customDetentTarget : undefined
      }
      flushToEdges={customLargeActive}
      testID="home-todo-sign-miner-fee-sheet"
      actions={stackActions}
      showActions={stackShowActions}
      actionsBlankCompensation={
        stackShowActions ? SHEET_CHOOSER_ACTIONS_BLANK_COMPENSATION : undefined
      }
    >
      {stackHost}
    </EgSheets>
  );
}

function MinerFeeAddressPaymentEntry({
  title,
  description,
  onPress,
}: {
  title: string;
  description: string;
  onPress: () => void;
}) {
  return (
    <HomeTodoMinerFeePaymentCard
      title={title}
      description={description}
      onPress={onPress}
      testID="home-todo-miner-fee-address"
    />
  );
}

function MinerFeeTronInfoTrigger({
  accessibilityLabel,
  testID,
  onPress,
}: {
  accessibilityLabel: string;
  testID: string;
  onPress: () => void;
}) {
  const { mode, spacing } = useEdsTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={edsPx(spacing['spacing-2'])}
      onPress={onPress}
      testID={testID}
    >
      <EgSymbol
        name="eds-information"
        mode={mode}
        size="sm"
        strokeColorToken="text-base-secondary"
        accessibilityLabel=""
      />
    </Pressable>
  );
}

function MinerFeeSpeedOptionsRoot({
  item,
  selected,
  customQuote,
  addressFlow,
  primeCustomForm,
  onOpenCustom,
  onBeforeOpenCustom,
  onUpdateOption,
  onCommitLine,
}: {
  item: HomeTodoItem;
  selected: HomeTodoMinerFeeOption;
  customQuote: HomeTodoMinerFeeQuote | null;
  addressFlow?: boolean;
  primeCustomForm: () => void;
  onOpenCustom: () => void;
  onBeforeOpenCustom: (fromAddress: boolean) => void;
  onUpdateOption: (option: HomeTodoMinerFeeOption) => void;
  onCommitLine: (line: string) => void;
}) {
  const openCustomPage = () => {
    onBeforeOpenCustom(Boolean(addressFlow));
    primeCustomForm();
    onOpenCustom();
  };

  const onSelect = (option: HomeTodoMinerFeeOption) => {
    if (option === 'custom') {
      if (customQuote) {
        onUpdateOption('custom');
        if (!addressFlow) {
          onCommitLine(formatHomeTodoMinerFeeQuoteLine(customQuote));
        }
        return;
      }
      openCustomPage();
      return;
    }
    onUpdateOption(option);
    if (!addressFlow) {
      onCommitLine(
        formatHomeTodoMinerFeeQuoteLine(resolveHomeTodoMinerFeeSpeedQuote(item, option)),
      );
    }
  };

  return (
    <HomeTodoMinerFeeSpeedOptions
      item={item}
      selected={selected}
      customQuote={customQuote}
      onSelect={onSelect}
      onOpenCustom={openCustomPage}
    />
  );
}
