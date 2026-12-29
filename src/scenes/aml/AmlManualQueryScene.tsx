import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EgDivider, EgSymbol } from '@/eds/home-ui';
import { EgInput } from '@/eds/input';
import { EgItem } from '@/eds/item';
import { shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';
import { EgDecorButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { EgCheckbox, EgRadio } from '@/eds/toggle';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { presentCregisVerify, useCregisVerifyStore } from '@/store';
import { edsPx } from '@/utils/edsTheme';

type QueryKind = 'address' | 'transaction';
type DirectionId = 'in' | 'out';
type ProviderId = 'elliptic' | 'chainalysis';
type PickerKind = 'type' | 'direction' | 'network' | 'coin' | null;

const NETWORKS = [
  { id: 'ethereum', name: 'Ethereum Mainnet', symbol: 'eds-eth-ethereum' },
  { id: 'solana', name: 'Solana', symbol: 'eds-sol-solana' },
  { id: 'bnb', name: 'BNB Smart Chain', symbol: 'eds-bnb-binance coin' },
  { id: 'base', name: 'Base', symbol: 'Base' },
  { id: 'optimism', name: 'Optimism', symbol: 'eds-op-optimism' },
  { id: 'zksync', name: 'zkSync Era', symbol: 'eds-zk-zksync' },
  { id: 'mantle', name: 'Mantle', symbol: 'eds-mnt-mantle' },
  { id: 'tron', name: 'TRON', symbol: 'eds-trx-tron' },
] as const;

const COINS = [
  { id: 'usdt', name: 'USDT', symbol: 'eds-usdt-tether usd' },
  { id: 'usdc', name: 'USDC', symbol: 'eds-usdc-usdcoin' },
  { id: 'eth', name: 'ETH', symbol: 'eds-eth-ethereum' },
  { id: 'btc', name: 'BTC', symbol: 'eds-btc-bitcoin' },
  { id: 'trx', name: 'TRX', symbol: 'eds-trx-tron' },
  { id: 'sol', name: 'SOL', symbol: 'eds-sol-solana' },
] as const;

type NetworkId = (typeof NETWORKS)[number]['id'];
type CoinId = (typeof COINS)[number]['id'];

const PROVIDERS: ReadonlyArray<{
  id: ProviderId;
  name: string;
  priceKey: 'home.amlManualQueryPriceElliptic' | 'home.amlManualQueryPriceChainalysis';
  reminderPriceKey:
    | 'home.amlManualQueryReminderPriceElliptic'
    | 'home.amlManualQueryReminderPriceChainalysis';
}> = [
  {
    id: 'elliptic',
    name: 'Elliptic',
    priceKey: 'home.amlManualQueryPriceElliptic',
    reminderPriceKey: 'home.amlManualQueryReminderPriceElliptic',
  },
  {
    id: 'chainalysis',
    name: 'Chainalysis',
    priceKey: 'home.amlManualQueryPriceChainalysis',
    reminderPriceKey: 'home.amlManualQueryReminderPriceChainalysis',
  },
];

/** 本会话勾选「下次不再提醒」后，确定直接进入交易密码。 */
let skipAmlManualQueryReminder = false;

/** 查询页停留超过此时长且未点确定，弹出查询超时。 */
const AML_MANUAL_QUERY_IDLE_TIMEOUT_MS = 3 * 60 * 1000;

function dropdownField(extra: object) {
  return extra as object;
}

function networkById(id: NetworkId | null) {
  return NETWORKS.find((item) => item.id === id) ?? null;
}

function coinById(id: CoinId | null) {
  return COINS.find((item) => item.id === id) ?? null;
}

function DropdownField({
  label,
  value,
  placeholder,
  leading,
  testID,
  onPress,
}: {
  label: string;
  value: string;
  placeholder?: string;
  leading?: ReactNode;
  testID: string;
  onPress: () => void;
}) {
  const { mode } = useEdsTheme();

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
      <View pointerEvents="none">
        <EgInput
          {...dropdownField({
            kind: 'menu',
            showChevron: true,
            leading,
          })}
          mode={mode}
          value={value}
          placeholder={placeholder}
          showClear={false}
          inputControl={false}
          accessibilityLabel={label}
          testID={testID}
        />
      </View>
    </Pressable>
  );
}

/** 手动查询 · 地址查询保留网络与地址；交易查询改为方向 / 币种 / 收款地址 / 交易哈希。 */
export function AmlManualQueryScene() {
  const { t } = useTranslation();
  const { mode, spacing, colors } = useEdsTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const [kind, setKind] = useState<QueryKind>('address');
  const [direction, setDirection] = useState<DirectionId | null>(null);
  const [networkId, setNetworkId] = useState<NetworkId | null>(null);
  const [coinId, setCoinId] = useState<CoinId | null>(null);
  const [receiveAddress, setReceiveAddress] = useState('');
  const [target, setTarget] = useState('');
  const [provider, setProvider] = useState<ProviderId | null>(null);
  const [picker, setPicker] = useState<PickerKind>(null);
  const [reminderVisible, setReminderVisible] = useState(false);
  const [timeoutVisible, setTimeoutVisible] = useState(false);
  const [idleWatchKey, setIdleWatchKey] = useState(0);
  const [dontRemind, setDontRemind] = useState(false);
  const pendingVerifyRef = useRef(false);
  const verifyVisible = useCregisVerifyStore((state) => state.visible);

  const title = t('home.amlManualQueryTitle');
  const confirmLabel = t('profile.confirmAction');
  const typeLabel = t('home.amlManualQueryType');
  const directionLabel = t('home.amlManualQueryDirection');
  const networkLabel = t('home.amlManualQueryNetwork');
  const coinLabel = t('home.amlManualQueryCoin');
  const pleaseSelect = t('home.amlManualQueryPleaseSelect');
  const pleaseEnter = t('home.amlManualQueryPleaseEnter');
  const providerLabel = t('home.amlManualQueryProvider');
  const selectedNetwork = networkById(networkId);
  const selectedCoin = coinById(coinId);
  const selectedProvider = PROVIDERS.find((item) => item.id === provider) ?? null;
  const isTransaction = kind === 'transaction';
  const addressFieldLabel =
    direction === 'out'
      ? t('home.amlManualQuerySendAddress')
      : t('home.amlManualQueryReceiveAddress');
  const targetLabel = isTransaction ? t('home.amlQueryDetailTx') : t('home.amlQueryDetailAddress');
  const typeValue = isTransaction
    ? t('home.amlManualQueryTypeTx')
    : t('home.amlManualQueryTypeAddress');
  const directionValue =
    direction === 'in'
      ? t('home.amlQueryDetailDirectionIn')
      : direction === 'out'
        ? t('home.amlQueryDetailDirectionOut')
        : '';
  const canSubmit = isTransaction
    ? direction != null &&
      coinId != null &&
      receiveAddress.trim().length > 0 &&
      target.trim().length > 0 &&
      provider != null
    : networkId != null && target.trim().length > 0 && provider != null;
  const fieldGap = edsPx(spacing['spacing-2']);
  const blockGap = edsPx(spacing['spacing-7']);
  const iconPx = edsPx(spacing['symbol-lg']);
  const confirmButtonHeight = edsPx(spacing['button-lg']);
  const confirmDockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const reminderIconPx = edsPx(spacing['avatar-5xl']);
  const pickerTitle =
    picker === 'network'
      ? networkLabel
      : picker === 'coin'
        ? coinLabel
        : picker === 'direction'
          ? directionLabel
          : typeLabel;

  const resetQueryFields = () => {
    setDirection(null);
    setNetworkId(null);
    setCoinId(null);
    setReceiveAddress('');
    setTarget('');
  };

  const startVerify = useCallback(() => {
    presentCregisVerify({
      type: 'trade-password',
      validate: isCregisMockTradePassword,
      onSuccess: () => {
        navigation.goBack();
      },
    });
  }, [navigation]);

  const submit = useCallback(() => {
    if (!canSubmit) return;
    if (skipAmlManualQueryReminder) {
      startVerify();
      return;
    }
    setDontRemind(false);
    setReminderVisible(true);
  }, [canSubmit, startVerify]);

  const continueAfterReminder = useCallback(() => {
    if (dontRemind) skipAmlManualQueryReminder = true;
    pendingVerifyRef.current = true;
    setReminderVisible(false);
  }, [dontRemind]);

  const dismissReminder = useCallback(() => {
    const shouldVerify = pendingVerifyRef.current;
    pendingVerifyRef.current = false;
    setReminderVisible(false);
    if (shouldVerify) startVerify();
  }, [startVerify]);

  const dismissTimeout = useCallback(() => {
    setTimeoutVisible(false);
    setIdleWatchKey((current) => current + 1);
  }, []);

  useEffect(() => {
    if (reminderVisible || timeoutVisible || verifyVisible) return;
    const timer = setTimeout(() => {
      setPicker(null);
      setTimeoutVisible(true);
    }, AML_MANUAL_QUERY_IDLE_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [idleWatchKey, reminderVisible, timeoutVisible, verifyVisible]);

  useLayoutEffect(() => {
    navigation.setOptions({
      title,
      ...(nativeNavBar ? { unstable_headerRightItems: () => [] } : {}),
    });
  }, [nativeNavBar, navigation, title]);

  const iconLead = (symbol: string, name: string) => (
    <EgSymbol name={symbol} mode={mode} displayPx={iconPx} accessibilityLabel={name} />
  );

  return (
    <SceneScaffold
      title={title}
      showNavBack
      fixedBottomChromeReserve={confirmButtonHeight + edsPx(spacing['spacing-5'])}
      fixedBottomChrome={
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: edsPx(spacing['spacing-7']),
            paddingBottom: confirmDockBottom,
          }}
        >
          <EgDecorButton
            label={confirmLabel}
            mode={mode}
            size="lg"
            figmaType="primary"
            disabled={!canSubmit}
            accessibilityLabel={confirmLabel}
            onPress={submit}
            style={{ alignSelf: 'stretch' }}
            testID="aml-manual-query-confirm"
          />
        </View>
      }
    >
      <View style={{ gap: blockGap }}>
        <View style={{ gap: fieldGap }}>
          {isTransaction ? null : <SceneText variant="bodyMediumStrong">{typeLabel}</SceneText>}
          <DropdownField
            label={typeLabel}
            value={typeValue}
            testID="aml-manual-query-type"
            onPress={() => setPicker('type')}
          />
        </View>
        {isTransaction ? (
          <>
            <View style={{ gap: fieldGap }}>
              <SceneText variant="bodyMediumStrong">{directionLabel}</SceneText>
              <DropdownField
                label={directionLabel}
                value={directionValue}
                placeholder={pleaseSelect}
                testID="aml-manual-query-direction"
                onPress={() => setPicker('direction')}
              />
            </View>
            <View style={{ gap: fieldGap }}>
              <SceneText variant="bodyMediumStrong">{coinLabel}</SceneText>
              <DropdownField
                label={coinLabel}
                value={selectedCoin?.name ?? ''}
                placeholder={pleaseSelect}
                leading={
                  selectedCoin ? iconLead(selectedCoin.symbol, selectedCoin.name) : undefined
                }
                testID="aml-manual-query-coin"
                onPress={() => setPicker('coin')}
              />
            </View>
            <View style={{ gap: fieldGap }}>
              <SceneText variant="bodyMediumStrong">{addressFieldLabel}</SceneText>
              <EgInput
                mode={mode}
                value={receiveAddress}
                placeholder={pleaseEnter}
                accessibilityLabel={addressFieldLabel}
                onChangeText={setReceiveAddress}
                testID="aml-manual-query-receive-address"
              />
            </View>
          </>
        ) : (
          <View style={{ gap: fieldGap }}>
            <SceneText variant="bodyMediumStrong">{networkLabel}</SceneText>
            <DropdownField
              label={networkLabel}
              value={selectedNetwork?.name ?? ''}
              placeholder={pleaseSelect}
              leading={
                selectedNetwork ? iconLead(selectedNetwork.symbol, selectedNetwork.name) : undefined
              }
              testID="aml-manual-query-network"
              onPress={() => setPicker('network')}
            />
          </View>
        )}
        <View style={{ gap: fieldGap }}>
          <SceneText variant="bodyMediumStrong">{targetLabel}</SceneText>
          <EgInput
            mode={mode}
            value={target}
            placeholder={pleaseEnter}
            accessibilityLabel={targetLabel}
            onChangeText={setTarget}
            testID="aml-manual-query-target"
          />
        </View>
        <EgDivider variant="page" mode={mode} />
        <View style={{ gap: fieldGap }}>
          <SceneText variant="bodyMediumStrong">{providerLabel}</SceneText>
          {PROVIDERS.map((item) => {
            const price = t(item.priceKey);
            const selected = provider === item.id;
            return (
              <EgItem
                key={item.id}
                mode={mode}
                icon={
                  <EgRadio
                    mode={mode}
                    size="md"
                    checked={selected}
                    accessibilityLabel={item.name}
                  />
                }
                label={item.name}
                value={price}
                showChevron={false}
                showDivider={false}
                padSize="md"
                onPress={() => setProvider(item.id)}
                accessibilityLabel={`${item.name} ${price}`}
                testID={`aml-manual-query-provider-${item.id}`}
              />
            );
          })}
          {isTransaction ? (
            <SceneText variant="bodySmallSecondary" style={{ textAlign: 'center' }}>
              {t('home.amlManualQueryTxHint')}
            </SceneText>
          ) : null}
        </View>
      </View>
      <EgSheets
        visible={picker != null}
        onDismiss={() => setPicker(null)}
        mode={mode}
        {...cregisEgSheetsScrollEdgeProps}
        detents={picker === 'network' || picker === 'coin' ? ['large'] : ['medium']}
        initialDetent={picker === 'network' || picker === 'coin' ? 'large' : 'medium'}
        title={pickerTitle}
        showTitle
        showLeft={false}
        showRight={picker === 'network' || picker === 'coin'}
        dismissible
        showActions={false}
        testID="aml-manual-query-picker-sheet"
      >
        <View>
          {picker === 'type'
            ? (
                [
                  { id: 'address' as const, label: t('home.amlManualQueryTypeAddress') },
                  { id: 'transaction' as const, label: t('home.amlManualQueryTypeTx') },
                ] as const
              ).map((item, index, list) => (
                <EgItem
                  key={item.id}
                  mode={mode}
                  label={item.label}
                  showChevron={false}
                  showDivider={index < list.length - 1}
                  trailingDisplay="custom"
                  trailing={
                    <EgRadio
                      mode={mode}
                      size="md"
                      checked={kind === item.id}
                      accessibilityLabel={item.label}
                    />
                  }
                  onPress={() => {
                    if (item.id !== kind) {
                      setKind(item.id);
                      resetQueryFields();
                    }
                    setPicker(null);
                  }}
                  accessibilityLabel={item.label}
                  testID={`aml-manual-query-type-${item.id}`}
                />
              ))
            : picker === 'direction'
              ? (
                  [
                    { id: 'in' as const, label: t('home.amlQueryDetailDirectionIn') },
                    { id: 'out' as const, label: t('home.amlQueryDetailDirectionOut') },
                  ] as const
                ).map((item, index, list) => (
                  <EgItem
                    key={item.id}
                    mode={mode}
                    label={item.label}
                    showChevron={false}
                    showDivider={index < list.length - 1}
                    trailingDisplay="custom"
                    trailing={
                      <EgRadio
                        mode={mode}
                        size="md"
                        checked={direction === item.id}
                        accessibilityLabel={item.label}
                      />
                    }
                    onPress={() => {
                      setDirection(item.id);
                      setPicker(null);
                    }}
                    accessibilityLabel={item.label}
                    testID={`aml-manual-query-direction-${item.id}`}
                  />
                ))
              : picker === 'coin'
                ? COINS.map((item, index) => (
                    <EgItem
                      key={item.id}
                      mode={mode}
                      icon={iconLead(item.symbol, item.name)}
                      label={item.name}
                      showChevron={false}
                      showDivider={index < COINS.length - 1}
                      trailingDisplay="custom"
                      trailing={
                        <EgRadio
                          mode={mode}
                          size="md"
                          checked={coinId === item.id}
                          accessibilityLabel={item.name}
                        />
                      }
                      onPress={() => {
                        setCoinId(item.id);
                        setPicker(null);
                      }}
                      accessibilityLabel={item.name}
                      testID={`aml-manual-query-coin-${item.id}`}
                    />
                  ))
                : NETWORKS.map((item, index) => (
                    <EgItem
                      key={item.id}
                      mode={mode}
                      icon={iconLead(item.symbol, item.name)}
                      label={item.name}
                      showChevron={false}
                      showDivider={index < NETWORKS.length - 1}
                      trailingDisplay="custom"
                      trailing={
                        <EgRadio
                          mode={mode}
                          size="md"
                          checked={networkId === item.id}
                          accessibilityLabel={item.name}
                        />
                      }
                      onPress={() => {
                        setNetworkId(item.id);
                        setPicker(null);
                      }}
                      accessibilityLabel={item.name}
                      testID={`aml-manual-query-network-${item.id}`}
                    />
                  ))}
        </View>
      </EgSheets>
      <EgSheets
        visible={reminderVisible}
        onDismiss={dismissReminder}
        mode={mode}
        {...cregisEgSheetsScrollEdgeProps}
        detents={['adaptive']}
        initialDetent="adaptive"
        showTitle={false}
        showLeft={false}
        showRight={false}
        dismissible
        showDragIndicator
        testID="aml-manual-query-reminder-sheet"
        actions={
          <View style={{ gap: edsPx(spacing['spacing-3']), alignItems: 'stretch' }}>
            <EgDecorButton
              label={t('home.amlManualQueryContinue')}
              mode={mode}
              size="lg"
              figmaType="primary"
              onPress={continueAfterReminder}
              style={{ alignSelf: 'stretch' }}
              testID="aml-manual-query-reminder-continue"
            />
            <EgDecorButton
              label={t('profile.cancelAction')}
              mode={mode}
              size="lg"
              figmaType="secondary"
              onPress={dismissReminder}
              style={{ alignSelf: 'stretch' }}
              testID="aml-manual-query-reminder-cancel"
            />
          </View>
        }
      >
        <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-4']) }}>
          <View
            style={{
              width: reminderIconPx,
              height: reminderIconPx,
              borderRadius: edsPx(spacing['radius-full']),
              backgroundColor: String(colors['status-success']),
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <EgSymbol
              name="eds-usd-symbolic"
              mode={mode}
              displayPx={edsPx(spacing['avatar-xl'])}
              strokeColorToken="text-same-white"
              accessibilityLabel={t('home.amlManualQueryReminderTitle')}
            />
          </View>
          <SceneText variant="title" style={{ textAlign: 'center' }}>
            {t('home.amlManualQueryReminderTitle')}
          </SceneText>
          <SceneText variant="body" style={{ textAlign: 'center' }}>
            {t('home.amlManualQueryReminderBody', {
              count: 0,
              price: selectedProvider ? t(selectedProvider.reminderPriceKey) : '',
            })}
          </SceneText>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: edsPx(spacing['spacing-2']),
            }}
          >
            <EgCheckbox
              mode={mode}
              size="md"
              checked={dontRemind}
              onCheckedChange={setDontRemind}
              accessibilityLabel={t('home.amlManualQueryDontRemind')}
              testID="aml-manual-query-dont-remind"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('home.amlManualQueryDontRemind')}
              onPress={() => setDontRemind((current) => !current)}
            >
              <SceneText variant="body">{t('home.amlManualQueryDontRemind')}</SceneText>
            </Pressable>
          </View>
        </View>
      </EgSheets>
      <EgSheets
        visible={timeoutVisible}
        onDismiss={dismissTimeout}
        mode={mode}
        {...cregisEgSheetsScrollEdgeProps}
        detents={['adaptive']}
        initialDetent="adaptive"
        showTitle={false}
        showLeft={false}
        showRight={false}
        dismissible
        showDragIndicator
        testID="aml-manual-query-timeout-sheet"
        actions={
          <EgDecorButton
            label={t('home.amlManualQueryTimeoutAck')}
            mode={mode}
            size="lg"
            figmaType="secondary"
            onPress={dismissTimeout}
            style={{ alignSelf: 'stretch' }}
            testID="aml-manual-query-timeout-ack"
          />
        }
      >
        <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-4']) }}>
          <SceneText variant="title" style={{ textAlign: 'center' }}>
            {t('home.amlManualQueryTimeoutTitle')}
          </SceneText>
          <SceneText variant="body" style={{ textAlign: 'center' }}>
            {t('home.amlManualQueryTimeoutBody')}
          </SceneText>
        </View>
      </EgSheets>
    </SceneScaffold>
  );
}
