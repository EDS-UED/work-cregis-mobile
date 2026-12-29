import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
  type NavigationProp,
  type RouteProp,
} from '@react-navigation/native';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isShellDebugEnabled } from '@/dev/shell-debug/shellDebugEnabled';
import { useShellDebugQaAddressBookStore } from '@/dev/shell-debug/useShellDebugQaAddressBookStore';
import { EgButtonGlass } from '@/eds/button-glass';
import { EgDataList, EgDataListPrimaryRow, EgDataListRow } from '@/eds/data-list';
import { EgDivider, EgSymbol } from '@/eds/home-ui';
import { EgInput } from '@/eds/input';
import { EgLink } from '@/eds/link-button';
import { EgMenu } from '@/eds/menu';
import {
  egNavBarNativeStackHeaderGlassItem,
  shouldUseEgNavBarNativeStack,
} from '@/eds/nav-bar';
import { EgDangerButton, EgDecorButton, EgOptionButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { EgTab, type EgTabItem } from '@/eds/tab';
import { EgTag } from '@/eds/tag';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { useAddressAddFlow } from '@/scenes/address-book/addressAddFlow';
import { addressLooksValid } from '@/scenes/address-book/addressEdit';
import { AddressBookSheetPager } from '@/scenes/address-book/AddressBookSheetPager';
import { AddressBookTokenChainIcon } from '@/scenes/address-book/AddressBookTokenChainIcon';
import { AddressEditSheet } from '@/scenes/address-book/AddressEditSheet';
import type { AddressTokenChoice } from '@/scenes/address-book/addressTokenChoices';
import {
  ADDRESS_BOOK_DEFAULT,
  ADDRESS_BOOK_TOKEN_OPTIONS,
  addressBookNetworksForToken,
  type AddressBookEntry,
  type AddressBookList,
  type AddressBookTokenOption,
} from '@/scenes/address-book/addressBookMock';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import { LIST_ROW_CHEVRON_STROKE_TOKEN } from '@/scenes/shared/listDisclosureChevron';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { presentCregisVerify, showCregisStatusCard, showCregisToast } from '@/store';
import { edsCryptoSymbolForCurrency } from '@/utils/edsCryptoSymbol';
import { edsPx } from '@/utils/edsTheme';

function AddressBookFilterButton({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const { mode } = useEdsTheme();
  const label = t('home.whitelistFilter');

  return (
    <EgButtonGlass
      kind="icon"
      icon="eds-filter"
      iconCount={1}
      size="md"
      mode={mode}
      onPress={onPress}
      accessibilityLabel={label}
      testID="address-book-filter"
    />
  );
}

function TokenFilterMark({ selected, count }: { selected: boolean; count: number }) {
  const { mode, spacing } = useEdsTheme();
  const { t } = useTranslation();

  if (count > 1) {
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: edsPx(spacing['spacing-2']),
        }}
      >
        <EgTag
          family="system"
          variant="subtle"
          size="sm"
          rowAlign
          mode={mode}
          label={String(count)}
          accessibilityLabel={String(count)}
        />
        <EgSymbol
          name="eds-arrow-right-mini-ios"
          mode={mode}
          size="sm"
          strokeColorToken={LIST_ROW_CHEVRON_STROKE_TOKEN}
          accessibilityLabel=""
        />
      </View>
    );
  }

  if (!selected) return null;

  return (
    <EgSymbol
      name="eds-tick"
      mode={mode}
      size="sm"
      strokeColorToken="status-success"
      accessibilityLabel={t('home.whitelistFilterToken')}
    />
  );
}

function TokenFilterRow({
  item,
  selected,
  onPress,
}: {
  item: AddressBookTokenOption;
  selected: boolean;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const layout = useMemo(() => {
    const base = getDataListRowLayout(spacing);
    return { ...base, marginH: 0, padH: 0 };
  }, [spacing]);
  const iconSize = edsPx(spacing['avatar-md']);
  const networks = addressBookNetworksForToken(item.symbol);
  const chainCount = networks.length;
  const multichainLabel = t('scenes.walletMultichain');

  return (
    <EgDataListRow
      mode={mode}
      axis="row"
      layout={layout}
      gap={layout.contentGap}
      accessibilityLabel={item.symbol}
      onPress={onPress}
    >
      <EgSymbol
        name={item.cryptoSymbol}
        mode={mode}
        displayPx={iconSize}
        accessibilityLabel={item.symbol}
      />
      <View
        style={{
          flex: 1,
          minWidth: 0,
          flexDirection: 'row',
          alignItems: 'center',
          gap: layout.contentSlotGap,
        }}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <EgDataListPrimaryRow
            mode={mode}
            weight="heavy"
            tag={
              item.multichain ? (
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
            {item.symbol}
          </EgDataListPrimaryRow>
        </View>
        <TokenFilterMark selected={selected} count={item.multichain ? chainCount : 0} />
      </View>
    </EgDataListRow>
  );
}

function AddressBookRow({
  entry,
  onDelete,
  onEdit,
  onCopied,
}: {
  entry: AddressBookEntry;
  onDelete: () => void;
  onEdit: () => void;
  onCopied: () => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const layout = useMemo(() => {
    const base = getDataListRowLayout(spacing);
    return { ...base, marginH: 0, padH: 0 };
  }, [spacing]);
  const iconSize = edsPx(spacing['avatar-md']);
  const cryptoSymbol = edsCryptoSymbolForCurrency(entry.currency);
  const moreLabel = `${t('home.whitelistCopyAddress')} ${t('home.whitelistEdit')} ${t('home.whitelistDelete')}`;

  return (
    <EgDataListRow
      mode={mode}
      axis="row"
      layout={layout}
      gap={layout.contentGap}
      contentStyle={{ alignItems: 'flex-start' }}
      accessibilityLabel={`${entry.currency} ${entry.network} ${entry.account} ${entry.address}`}
    >
      <View style={{ flex: 1, minWidth: 0, gap: edsPx(spacing['spacing-2']) }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: edsPx(spacing['spacing-2']),
          }}
        >
          {cryptoSymbol ? (
            <EgSymbol
              name={cryptoSymbol}
              mode={mode}
              displayPx={iconSize}
              accessibilityLabel={entry.currency}
            />
          ) : (
            <View style={{ width: iconSize, height: iconSize }} />
          )}
          <SceneText variant="bodySemibold">{entry.currency}</SceneText>
          <EgTag
            family="system"
            variant="stroke-subtle"
            size="sm"
            rowAlign
            mode={mode}
            label={entry.network}
            accessibilityLabel={entry.network}
          />
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: layout.contentSlotGap,
          }}
        >
          <View
            style={{
              flex: 1,
              minWidth: 0,
              flexDirection: 'row',
              alignItems: 'center',
              gap: edsPx(spacing['spacing-2']),
            }}
          >
            <EgTag
              family="colorful"
              colorfulStyle="grass"
              size="sm"
              rowAlign
              mode={mode}
              label={entry.account}
              accessibilityLabel={entry.account}
            />
            <SceneText variant="bodySmall" numberOfLines={1} style={{ flex: 1, minWidth: 0 }}>
              {entry.address}
            </SceneText>
          </View>
          <EgMenu
            mode={mode}
            placement="bottom"
            align="end"
            selectedId=""
            accessibilityLabel={moreLabel}
            items={[
              { id: 'copy', label: t('home.whitelistCopyAddress') },
              { id: 'edit', label: t('home.whitelistEdit') },
              { id: 'delete', label: t('home.whitelistDelete'), destructive: true },
            ]}
            onSelect={(id) => {
              if (id === 'copy') {
                void Clipboard.setStringAsync(entry.address).then(() => onCopied());
                return;
              }
              if (id === 'delete') onDelete();
              if (id === 'edit') onEdit();
            }}
            trigger={
              <EgSymbol
                name="eds-more-with-basis"
                mode={mode}
                size="sm"
                strokeColorToken="text-base-tertiary"
                accessibilityLabel=""
              />
            }
          />
        </View>
      </View>
    </EgDataListRow>
  );
}

function AddressBookEmptyState({ section }: { section: AddressBookList }) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const iconPx = edsPx(spacing['avatar-xl']);
  const title =
    section === 'whitelist' ? t('home.whitelistEmptyTitle') : t('home.todoEmpty');
  const body =
    section === 'whitelist' ? t('home.whitelistEmptyBody') : t('home.blacklistEmptyBody');

  return (
    <View
      style={{
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: edsPx(spacing['spacing-3']),
      }}
      accessibilityRole="text"
      accessibilityLabel={`${title} ${body}`}
    >
      <EgSymbol
        name="eds-business-7"
        mode={mode}
        displayPx={iconPx}
        strokeColorToken="text-base-primary"
        accessibilityLabel={title}
      />
      <SceneText variant="bodyMediumStrong" style={{ textAlign: 'center' }}>
        {title}
      </SceneText>
      <SceneText variant="bodySmallSecondary" style={{ textAlign: 'center' }}>
        {body}
      </SceneText>
    </View>
  );
}

export function AddressBookScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const route = useRoute<RouteProp<HomeStackParamList, 'Whitelist'>>();
  const { mode, spacing } = useEdsTheme();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const addLabel = t('home.whitelistAddAddress');
  const addButtonHeight = edsPx(spacing['button-lg']);
  const addDockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const [section, setSection] = useState<AddressBookList>(route.params?.list ?? 'whitelist');
  const qaEmptyTick = useShellDebugQaAddressBookStore((state) => state.emptyTick);
  const qaEmpty = isShellDebugEnabled() ? qaEmptyTick : 0;
  const [entries, setEntries] = useState<AddressBookEntry[]>(() =>
    qaEmpty > 0 ? [] : ADDRESS_BOOK_DEFAULT,
  );
  const appliedQaEmpty = useRef(qaEmpty);
  const begin = useAddressAddFlow((state) => state.begin);
  const pendingBatch = useAddressAddFlow((state) => state.pending);
  const flowNotice = useAddressAddFlow((state) => state.notice);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pickingToken, setPickingToken] = useState(false);
  const [editAlias, setEditAlias] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editCurrency, setEditCurrency] = useState('');
  const [editNetwork, setEditNetwork] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  /** 确认删除后等 Sheet 卸完再拉起 Google 验证，避免验证浮层随 Sheet 一起被关掉。 */
  const openGaAfterDelete = useRef<string | null>(null);

  useEffect(() => {
    if (route.params?.list) setSection(route.params.list);
  }, [route.params?.entry, route.params?.list]);

  useEffect(() => {
    if (qaEmpty === appliedQaEmpty.current) return;
    appliedQaEmpty.current = qaEmpty;
    setEntries(qaEmpty > 0 ? [] : ADDRESS_BOOK_DEFAULT);
  }, [qaEmpty]);

  useEffect(() => {
    if (!pendingBatch && !flowNotice) return;
    const pending = useAddressAddFlow.getState().takePending();
    const notice = useAddressAddFlow.getState().takeNotice();
    if (pending) {
      setEntries((current) => [
        ...pending.drafts.map((draft) => ({
          id: draft.id,
          list: pending.list,
          currency: pending.token.symbol,
          network: pending.token.subtitle,
          address: draft.address,
          account: draft.alias,
        })),
        ...current,
      ]);
      setSection(pending.list);
    }
    if (notice === 'success') showCregisStatusCard(t('home.addressMfaSuccess'));
  }, [flowNotice, pendingBatch, t]);

  const openEdit = (entry: AddressBookEntry) => {
    setEditingId(entry.id);
    setEditAlias(entry.account);
    setEditAddress(entry.address);
    setEditCurrency(entry.currency);
    setEditNetwork(entry.network);
    setPickingToken(false);
  };

  const closeEdit = () => {
    setEditingId(null);
    setPickingToken(false);
  };

  const confirmEdit = () => {
    if (!editingId) return;
    if (!addressLooksValid(editCurrency, editNetwork, editAddress)) {
      showCregisToast(t('home.addressEditInvalid'));
      return;
    }
    const alias = editAlias.trim();
    const address = editAddress.trim();
    setEntries((current) =>
      current.map((item) =>
        item.id === editingId
          ? { ...item, account: alias, address, currency: editCurrency, network: editNetwork }
          : item,
      ),
    );
    closeEdit();
  };

  const selectEditToken = (choice: AddressTokenChoice) => {
    setEditCurrency(choice.symbol);
    setEditNetwork(choice.subtitle);
    setPickingToken(false);
  };
  const [filterVisible, setFilterVisible] = useState(false);
  const [filterPage, setFilterPage] = useState<'fields' | 'tokens' | 'chains'>('fields');
  const [addressQuery, setAddressQuery] = useState('');
  const [aliasQuery, setAliasQuery] = useState('');
  const [tokenSymbol, setTokenSymbol] = useState<string | null>(null);
  const [tokenNetwork, setTokenNetwork] = useState<string | null>(null);
  const [appliedAddress, setAppliedAddress] = useState('');
  const [appliedAlias, setAppliedAlias] = useState('');
  const [appliedToken, setAppliedToken] = useState<string | null>(null);
  const [appliedNetwork, setAppliedNetwork] = useState<string | null>(null);
  const [chainSymbol, setChainSymbol] = useState<string | null>(null);

  const tabs: EgTabItem[] = [
    { id: 'whitelist', label: t('home.whitelist') },
    { id: 'blacklist', label: t('home.blacklist') },
  ];
  const sectionEntries = entries.filter((entry) => entry.list === section);
  const addressNeedle = appliedAddress.trim().toLowerCase();
  const aliasNeedle = appliedAlias.trim().toLowerCase();
  const visible = sectionEntries.filter((entry) => {
    if (addressNeedle && !entry.address.toLowerCase().includes(addressNeedle)) return false;
    if (aliasNeedle && !entry.account.toLowerCase().includes(aliasNeedle)) return false;
    if (appliedToken && entry.currency !== appliedToken) return false;
    if (appliedNetwork && entry.network !== appliedNetwork) return false;
    return true;
  });
  const tokenFieldValue = tokenSymbol
    ? tokenNetwork
      ? `${tokenSymbol} ${tokenNetwork}`
      : tokenSymbol
    : '';
  const chainNetworks = chainSymbol ? addressBookNetworksForToken(chainSymbol) : [];
  const chainToken = chainSymbol
    ? ADDRESS_BOOK_TOKEN_OPTIONS.find((item) => item.symbol === chainSymbol)
    : undefined;
  const filterPageIndex = filterPage === 'tokens' ? 1 : filterPage === 'chains' ? 2 : 0;
  const closeFilter = useCallback(() => {
    setFilterVisible(false);
    setFilterPage('fields');
  }, []);

  const openFilter = useCallback(() => {
    setAddressQuery(appliedAddress);
    setAliasQuery(appliedAlias);
    setTokenSymbol(appliedToken);
    setTokenNetwork(appliedNetwork);
    setFilterPage('fields');
    setFilterVisible(true);
  }, [appliedAddress, appliedAlias, appliedNetwork, appliedToken]);

  const resetFilterDraft = useCallback(() => {
    setAddressQuery('');
    setAliasQuery('');
    setTokenSymbol(null);
    setTokenNetwork(null);
  }, []);

  const applyFilter = useCallback(() => {
    setAppliedAddress(addressQuery);
    setAppliedAlias(aliasQuery);
    setAppliedToken(tokenSymbol);
    setAppliedNetwork(tokenNetwork);
    setFilterVisible(false);
    setFilterPage('fields');
  }, [addressQuery, aliasQuery, tokenNetwork, tokenSymbol]);

  const onDeleteSheetDismiss = () => {
    const id = openGaAfterDelete.current;
    openGaAfterDelete.current = null;
    setPendingDeleteId(null);
    if (!id) return;
    presentCregisVerify({
      type: 'google',
      validate: isCregisMockTradePassword,
      onSuccess: () => {
        setEntries((current) => current.filter((item) => item.id !== id));
      },
    });
  };

  useFocusEffect(
    useCallback(() => {
      if (!nativeNavBar) return;
      navigation.setOptions({
        headerBackVisible: true,
        unstable_headerLeftItems: () => [],
        unstable_headerRightItems: () => [
          egNavBarNativeStackHeaderGlassItem(<AddressBookFilterButton onPress={openFilter} />),
        ],
      });
    }, [nativeNavBar, navigation, openFilter]),
  );

  return (
    <View style={{ flex: 1 }}>
    <SceneScaffold
      title={t('team.addressBook')}
      showNavBack
      bodyScrollEnabled={sectionEntries.length > 0}
      contentPaddingBottom={addButtonHeight + edsPx(spacing['spacing-5'])}
      overlayNavTrailing={nativeNavBar ? undefined : <AddressBookFilterButton onPress={openFilter} />}
      fixedBottomChrome={
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: edsPx(spacing['spacing-7']),
            paddingBottom: addDockBottom,
          }}
        >
          <EgDecorButton
            label={addLabel}
            mode={mode}
            size="lg"
            figmaType="primary"
            accessibilityLabel={addLabel}
            onPress={() => {
              begin(
                section,
                entries.filter((item) => item.list === section).map((item) => item.address),
              );
              navigation.navigate('AddressTokenSelect');
            }}
            style={{ alignSelf: 'stretch' }}
          />
        </View>
      }
      pinnedHeader={
        <EgTab
          mode={mode}
          items={tabs}
          selectedId={section}
          onSelect={(id) => setSection(id as AddressBookList)}
          swipeToSwitch={false}
          accessibilityLabel={t('team.addressBook')}
        />
      }
    >
      {sectionEntries.length === 0 ? (
        <AddressBookEmptyState section={section} />
      ) : visible.length === 0 ? (
        <SceneText variant="bodySmallSecondary">{t('home.todoEmpty')}</SceneText>
      ) : (
        <EgDataList sceneContentInset={0} accessibilityLabel={t('team.addressBook')}>
          {visible.map((entry, index) => (
            <View key={entry.id}>
              <AddressBookRow
                entry={entry}
                onDelete={() => setPendingDeleteId(entry.id)}
                onEdit={() => openEdit(entry)}
                onCopied={() => showCregisToast(t('home.addressCopied'))}
              />
              {index < visible.length - 1 ? <EgDivider variant="module" mode={mode} /> : null}
            </View>
          ))}
        </EgDataList>
      )}
      <EgSheets
        visible={filterVisible}
        onDismiss={closeFilter}
        mode={mode}
        detents={['large']}
        initialDetent="large"
        {...cregisEgSheetsScrollEdgeProps}
        title={
          filterPage === 'tokens'
            ? t('home.whitelistFilterToken')
            : filterPage === 'chains' && chainSymbol
              ? chainSymbol
              : t('home.whitelistFilter')
        }
        showTitle
        showLeft={filterPage !== 'fields'}
        onBack={() => setFilterPage(filterPage === 'chains' ? 'tokens' : 'fields')}
        showRight={filterPage === 'fields'}
        dismissible
        showActions={filterPage === 'fields'}
        actions={
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              width: windowWidth - edsPx(spacing['spacing-5']) * 2,
              gap: edsPx(spacing['spacing-3']),
            }}
          >
            <EgOptionButton
              label={t('home.whitelistFilterReset')}
              mode={mode}
              size="lg"
              figmaType="secondary"
              accessibilityLabel={t('home.whitelistFilterReset')}
              onPress={resetFilterDraft}
              style={{
                flexGrow: 1,
                flexBasis: 0,
                width: (windowWidth - edsPx(spacing['spacing-5']) * 2 - edsPx(spacing['spacing-3'])) / 2,
              }}
            />
            <EgDecorButton
              label={t('home.whitelistFilterApply')}
              mode={mode}
              size="lg"
              figmaType="primary"
              accessibilityLabel={t('home.whitelistFilterApply')}
              onPress={applyFilter}
              style={{
                flexGrow: 1,
                flexBasis: 0,
                width: (windowWidth - edsPx(spacing['spacing-5']) * 2 - edsPx(spacing['spacing-3'])) / 2,
              }}
            />
          </View>
        }
        testID="address-book-filter-sheet"
      >
        <AddressBookSheetPager
          pageIndex={filterPageIndex}
          pages={[
            <View key="fields" style={{ gap: edsPx(spacing['spacing-5']) }}>
              <View style={{ gap: edsPx(spacing['spacing-2']) }}>
                <SceneText variant="bodyMediumStrong">{t('home.whitelistFilterAddress')}</SceneText>
                <EgInput
                  mode={mode}
                  value={addressQuery}
                  placeholder={t('home.whitelistFilterAddress')}
                  accessibilityLabel={t('home.whitelistFilterAddress')}
                  onChangeText={setAddressQuery}
                />
              </View>
              <View style={{ gap: edsPx(spacing['spacing-2']) }}>
                <SceneText variant="bodyMediumStrong">{t('home.whitelistFilterAlias')}</SceneText>
                <EgInput
                  mode={mode}
                  value={aliasQuery}
                  placeholder={t('home.whitelistFilterAlias')}
                  accessibilityLabel={t('home.whitelistFilterAlias')}
                  onChangeText={setAliasQuery}
                />
              </View>
              <View style={{ gap: edsPx(spacing['spacing-2']) }}>
                <SceneText variant="bodyMediumStrong">{t('home.whitelistFilterToken')}</SceneText>
                <EgInput
                  {...({ kind: 'menu', showChevron: true } as object)}
                  mode={mode}
                  value={tokenFieldValue}
                  placeholder={t('home.whitelistFilterToken')}
                  accessibilityLabel={t('home.whitelistFilterToken')}
                  onPress={() => setFilterPage('tokens')}
                />
              </View>
            </View>,
            <EgDataList
              key="tokens"
              sceneContentInset={0}
              accessibilityLabel={t('home.whitelistFilterToken')}
            >
              {ADDRESS_BOOK_TOKEN_OPTIONS.map((item) => {
                const networks = addressBookNetworksForToken(item.symbol);
                return (
                  <TokenFilterRow
                    key={item.symbol}
                    item={item}
                    selected={tokenSymbol === item.symbol && tokenNetwork == null}
                    onPress={() => {
                      if (item.multichain && networks.length > 1) {
                        setChainSymbol(item.symbol);
                        setFilterPage('chains');
                        return;
                      }
                      setTokenNetwork(null);
                      setTokenSymbol((current) => (current === item.symbol ? null : item.symbol));
                      setFilterPage('fields');
                    }}
                  />
                );
              })}
            </EgDataList>,
            chainSymbol ? (
              <EgDataList key="chains" sceneContentInset={0} accessibilityLabel={chainSymbol}>
                {chainNetworks.map((network) => (
                  <EgDataListRow
                    key={network}
                    mode={mode}
                    axis="row"
                    layout={{ ...getDataListRowLayout(spacing), marginH: 0, padH: 0 }}
                    gap={getDataListRowLayout(spacing).contentGap}
                    accessibilityLabel={network}
                    onPress={() => {
                      setTokenSymbol(chainSymbol);
                      setTokenNetwork((current) => (current === network ? null : network));
                      setFilterPage('fields');
                    }}
                  >
                    {chainToken ? (
                      <AddressBookTokenChainIcon
                        tokenSymbol={chainToken.cryptoSymbol}
                        network={network}
                        tokenName={chainSymbol}
                      />
                    ) : null}
                    <View
                      style={{
                        flex: 1,
                        minWidth: 0,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: edsPx(spacing['spacing-2']),
                      }}
                    >
                      <SceneText variant="bodySemibold">{network}</SceneText>
                      {tokenSymbol === chainSymbol && tokenNetwork === network ? (
                        <EgSymbol
                          name="eds-tick"
                          mode={mode}
                          size="sm"
                          strokeColorToken="status-success"
                          accessibilityLabel={network}
                        />
                      ) : null}
                    </View>
                  </EgDataListRow>
                ))}
              </EgDataList>
            ) : (
              <View key="chains" />
            ),
          ]}
        />
      </EgSheets>
    </SceneScaffold>
    <AddressEditSheet
      visible={editingId !== null}
      pickingToken={pickingToken}
      alias={editAlias}
      address={editAddress}
      currency={editCurrency}
      network={editNetwork}
      onChangeAlias={setEditAlias}
      onChangeAddress={setEditAddress}
      onDismiss={closeEdit}
      onConfirm={confirmEdit}
      onPickToken={() => setPickingToken(true)}
      onBackToken={() => setPickingToken(false)}
      onSelectToken={selectEditToken}
    />
    <EgSheets
      visible={pendingDeleteId !== null}
      onDismiss={onDeleteSheetDismiss}
      mode={mode}
      detents={['adaptive']}
      initialDetent="adaptive"
      showTitle={false}
      showLeft={false}
      showRight={false}
      dismissible
      {...cregisEgSheetsScrollEdgeProps}
      testID="address-delete-sheet"
      actions={
        <View style={{ gap: edsPx(spacing['spacing-4']), alignItems: 'stretch' }}>
          <EgDangerButton
            label={t('home.whitelistDelete')}
            mode={mode}
            size="lg"
            figmaType="primary"
            accessibilityLabel={t('home.whitelistDelete')}
            onPress={() => {
              const id = pendingDeleteId;
              if (!id) return;
              openGaAfterDelete.current = id;
              setPendingDeleteId(null);
            }}
            style={{ alignSelf: 'stretch' }}
          />
          <EgLink
            mode={mode}
            size="lg"
            tone="option"
            label={t('profile.identityExitCancel')}
            accessibilityLabel={t('profile.identityExitCancel')}
            onPress={() => setPendingDeleteId(null)}
            style={{ alignSelf: 'center' }}
          />
        </View>
      }
    >
      <SceneText variant="title" style={{ textAlign: 'center' }}>
        {t('home.addressDeleteTitle')}
      </SceneText>
    </EgSheets>
    </View>
  );
}
