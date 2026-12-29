import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { EgButtonGlass } from '@/eds/button-glass';
import {
  EgDataList,
  EgDataListPrimaryRow,
  EgDataListRow,
  EgDataListSubText,
} from '@/eds/data-list';
import { EgSymbol } from '@/eds/home-ui';
import {
  egNavBarNativeStackHeaderGlassItem,
  shouldUseEgNavBarNativeStack,
} from '@/eds/nav-bar';
import { EgDecorButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { EgCheckbox, EgSwitch } from '@/eds/toggle';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  AML_AUTO_RULES,
  type AmlAutoRule,
  type AmlRuleScope,
} from '@/scenes/aml/amlAutoRulesMock';
import { AmlRuleDetailSheet } from '@/scenes/aml/AmlRuleDetailSheet';
import { useAmlQaEmpty } from '@/scenes/aml/amlQaEmpty';
import { AmlPinnedChrome, type AmlSection } from '@/scenes/aml/AmlSectionSwitch';
import { HomeTodoEmptyState } from '@/scenes/home/HomeTodoEmptyState';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import {
  egDataListGraphicIconSymbolPx,
  egDataListGraphicSlotPx,
} from '@/scenes/shared/egDataListGraphicMetrics';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { presentCregisVerify } from '@/store';
import { edsPx } from '@/utils/edsTheme';
import { formatMobileDateTime } from '@/utils/formatMobileDateTime';

const SCOPE_LABEL_KEY: Record<AmlRuleScope, AmlAutoRule['nameKey']> = {
  manualOut: 'home.amlRuleScopeManualOut',
  apiWithdraw: 'home.amlRuleScopeApiWithdraw',
  apiDeposit: 'home.amlRuleScopeApiDeposit',
};

type RuleFilters = {
  provider: string[];
  status: Array<'enabled' | 'disabled'>;
  direction: AmlRuleScope[];
  creator: string[];
  waas: string[];
  wallet: string[];
};

const EMPTY_FILTERS: RuleFilters = {
  provider: [],
  status: [],
  direction: [],
  creator: [],
  waas: [],
  wallet: [],
};

type PendingToggle = {
  id: string;
  next: boolean;
};

function AmlRulesFilterNavButton({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const { mode } = useEdsTheme();

  return (
    <EgButtonGlass
      kind="icon"
      icon="eds-filter"
      iconCount={1}
      size="md"
      mode={mode}
      onPress={onPress}
      accessibilityLabel={t('home.amlFilterTitle')}
      testID="aml-rule-filter"
    />
  );
}

function uniqueValues(values: string[]): string[] {
  return [...new Set(values.filter((value) => value.length > 0))];
}

function AmlRuleDirectionIcon({ direction }: { direction: AmlAutoRule['direction'] }) {
  const { t } = useTranslation();
  const { mode, colors, spacing } = useEdsTheme();
  const inflow = direction === 'inflow';
  const slot = egDataListGraphicSlotPx(spacing, 'sm');
  const iconPx = egDataListGraphicIconSymbolPx(spacing, 'sm');

  return (
    <View
      accessibilityLabel={t(inflow ? 'home.amlRuleInflow' : 'home.amlRuleOutflow')}
      style={{
        width: slot,
        height: slot,
        borderRadius: edsPx(spacing['radius-full']),
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: String(inflow ? colors['status-success'] : colors['material-match']),
      }}
    >
      <EgSymbol
        name={inflow ? 'eds-arrow-entry' : 'eds-arrow-outflow'}
        mode={mode}
        displayPx={iconPx}
        strokeColorToken="stroke-same-white"
        accessibilityLabel=""
      />
    </View>
  );
}

function toggleValue<T extends string>(values: T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

function matchesSelection<T extends string>(selected: T[], value: T): boolean {
  return selected.length === 0 || selected.includes(value);
}

function AmlAutoRuleRow({
  rule,
  enabled,
  onToggle,
  onOpen,
}: {
  rule: AmlAutoRule;
  enabled: boolean;
  onToggle: (next: boolean) => void;
  onOpen?: () => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const layout = useMemo(() => {
    const base = getDataListRowLayout(spacing);
    return { ...base, marginH: 0, padH: 0 };
  }, [spacing]);
  const name = rule.name;
  const status = enabled ? t('home.amlRuleEnabled') : t('home.amlRuleDisabled');
  const rowStyle = {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: layout.contentGap,
  };
  const rowBody = (
    <>
      <AmlRuleDirectionIcon direction={rule.direction} />
      <View style={{ flex: 1, minWidth: 0, gap: layout.titleSubGap }}>
        <EgDataListPrimaryRow mode={mode} weight="heavy">
          {name}
        </EgDataListPrimaryRow>
        <EgDataListSubText mode={mode} segmentA={rule.amlId} segmentB="" numberOfLines={1} />
        <EgDataListSubText mode={mode} segmentA={t(rule.nameKey)} segmentB="" numberOfLines={1} />
        <EgDataListSubText
          mode={mode}
          segmentA={`${t('home.amlRuleProvider')}${rule.provider}`}
          segmentB=""
          numberOfLines={1}
        />
        <EgDataListSubText
          mode={mode}
          segmentA={`${t('home.amlRuleCreatedAt')}${formatMobileDateTime(rule.createdAt)}`}
          segmentB=""
          numberOfLines={1}
        />
      </View>
    </>
  );

  return (
    <EgDataListRow
      mode={mode}
      axis="row"
      layout={layout}
      gap={layout.contentSlotGap}
      interactive={false}
      accessibilityLabel={`${t(rule.direction === 'inflow' ? 'home.amlRuleInflow' : 'home.amlRuleOutflow')} ${name} ${t('home.amlRuleNumber')}${rule.number}`}
    >
      {onOpen ? (
        <Pressable accessibilityRole="button" onPress={onOpen} style={rowStyle}>
          {rowBody}
        </Pressable>
      ) : (
        <View style={rowStyle}>{rowBody}</View>
      )}
      <EgSwitch
        mode={mode}
        size="md"
        value={enabled}
        onValueChange={onToggle}
        accessibilityLabel={status}
      />
    </EgDataListRow>
  );
}

function FilterChoice({
  label,
  checked,
  onPress,
}: {
  label: string;
  checked: boolean;
  onPress: () => void;
}) {
  const { mode, spacing } = useEdsTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: edsPx(spacing['spacing-2']),
      }}
    >
      <EgCheckbox mode={mode} checked={checked} onCheckedChange={() => onPress()} accessibilityLabel={label} />
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
        <SceneText variant="body">{label}</SceneText>
      </Pressable>
    </View>
  );
}

/** 快捷服务「AML自动规则」。 */
export function AmlAutoRulesScene({
  active,
  section,
  onSectionChange,
}: {
  active: boolean;
  section: AmlSection;
  onSectionChange: (section: AmlSection) => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<RuleFilters>(EMPTY_FILTERS);
  const [filterVisible, setFilterVisible] = useState(false);
  const [enabledById, setEnabledById] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(AML_AUTO_RULES.map((rule) => [rule.id, rule.enabled])),
  );
  const [pending, setPending] = useState<PendingToggle | null>(null);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const pendingVerifyRef = useRef<PendingToggle | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const navigation = useNavigation();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const qaEmpty = useAmlQaEmpty();
  const openFilter = useCallback(() => setFilterVisible(true), []);

  const gap = edsPx(spacing['spacing-2']);
  const sectionGap = edsPx(spacing['spacing-2']);

  const providers = useMemo(() => uniqueValues(AML_AUTO_RULES.map((rule) => rule.provider)), []);
  const creators = useMemo(() => uniqueValues(AML_AUTO_RULES.map((rule) => rule.creator)), []);
  const waasProjects = useMemo(() => uniqueValues(AML_AUTO_RULES.map((rule) => rule.waasProject)), []);
  const wallets = useMemo(() => uniqueValues(AML_AUTO_RULES.map((rule) => rule.wallet)), []);
  const directions: AmlRuleScope[] = ['manualOut', 'apiWithdraw', 'apiDeposit'];

  const rules = useMemo(() => {
    if (qaEmpty) return [];
    const q = query.trim().toLowerCase();
    return AML_AUTO_RULES.filter((rule) => {
      const enabled = enabledById[rule.id] ?? rule.enabled;
      const name = rule.name;
      const scope = t(SCOPE_LABEL_KEY[rule.scope]);
      const haystack = `${name} ${rule.amlId} ${scope} ${rule.provider}`.toLowerCase();
      if (q && !haystack.includes(q)) return false;
      if (!matchesSelection(filters.provider, rule.provider)) return false;
      if (!matchesSelection(filters.direction, rule.scope)) return false;
      if (!matchesSelection(filters.creator, rule.creator)) return false;
      if (!matchesSelection(filters.waas, rule.waasProject)) return false;
      if (!matchesSelection(filters.wallet, rule.wallet)) return false;
      const status = enabled ? 'enabled' : 'disabled';
      return matchesSelection(filters.status, status);
    });
  }, [enabledById, filters, qaEmpty, query, t]);

  const closeVerify = () => {
    pendingVerifyRef.current = null;
    setPending(null);
    setConfirmVisible(false);
  };

  const confirmToggle = () => {
    if (pending == null) return;
    pendingVerifyRef.current = pending;
    setConfirmVisible(false);
  };

  /** 确认 Sheet 卸完再拉起交易密码，避免列表上唯一 Modal 退场时把验证浮层一起关掉。 */
  const onConfirmSheetDismiss = () => {
    const nextPending = pendingVerifyRef.current;
    pendingVerifyRef.current = null;
    setPending(null);
    setConfirmVisible(false);
    if (nextPending == null) return;
    presentCregisVerify({
      type: 'trade-password',
      validate: isCregisMockTradePassword,
      onSuccess: () => {
        setEnabledById((current) => ({ ...current, [nextPending.id]: nextPending.next }));
      },
    });
  };

  useLayoutEffect(() => {
    if (!active) return;
    navigation.setOptions({
      title: t('home.amlPageTitle'),
      ...(nativeNavBar
        ? {
            unstable_headerRightItems: () => [
              egNavBarNativeStackHeaderGlassItem(<AmlRulesFilterNavButton onPress={openFilter} />),
            ],
          }
        : {}),
    });
  }, [active, nativeNavBar, navigation, openFilter, t]);

  return (
    <SceneScaffold
      title={t('home.amlPageTitle')}
      showNavBack
      syncNavigation={active}
      overlayNavTrailing={
        nativeNavBar ? undefined : <AmlRulesFilterNavButton onPress={openFilter} />
      }
      pinnedHeader={
        <AmlPinnedChrome
          selected={section}
          onSelectSection={onSectionChange}
          query={query}
          onChangeQuery={setQuery}
          placeholder={t('home.amlRuleSearchPlaceholder')}
          searchTestID="aml-rule-search"
        />
      }
    >
      <EgDataList
        sceneContentInset={0}
        accessibilityLabel={t('home.quickServiceAmlAutoRule')}
      >
        {rules.map((rule) => (
          <AmlAutoRuleRow
            key={rule.id}
            rule={rule}
            enabled={enabledById[rule.id] ?? rule.enabled}
            onOpen={() => setDetailId(rule.id)}
            onToggle={(next) => {
              setPending({ id: rule.id, next });
              setConfirmVisible(true);
            }}
          />
        ))}
      </EgDataList>

      <AmlRuleDetailSheet
        rule={AML_AUTO_RULES.find((rule) => rule.id === detailId) ?? null}
        enabled={
          detailId == null
            ? false
            : (enabledById[detailId] ??
              AML_AUTO_RULES.find((rule) => rule.id === detailId)?.enabled ??
              false)
        }
        onDismiss={() => setDetailId(null)}
        onToggleRequest={(next) => {
          if (detailId == null) return;
          setEnabledById((current) => ({ ...current, [detailId]: next }));
        }}
      />

      <EgSheets
        visible={filterVisible}
        onDismiss={() => setFilterVisible(false)}
        mode={mode}
        {...cregisEgSheetsScrollEdgeProps}
        detents={['large']}
        initialDetent="large"
        title={t('home.amlFilterTitle')}
        showTitle
        showLeft={false}
        showRight
        dismissible
        showActions={false}
        testID="aml-rule-filter-sheet"
      >
        <View style={{ gap: edsPx(spacing['spacing-5']) }}>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlFilterProvider')}</SceneText>
            {providers.map((provider) => (
              <FilterChoice
                key={provider}
                label={provider}
                checked={filters.provider.includes(provider)}
                onPress={() =>
                  setFilters((current) => ({
                    ...current,
                    provider: toggleValue(current.provider, provider),
                  }))
                }
              />
            ))}
          </View>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlFilterStatus')}</SceneText>
            <FilterChoice
              label={t('home.amlRuleEnabled')}
              checked={filters.status.includes('enabled')}
              onPress={() =>
                setFilters((current) => ({
                  ...current,
                  status: toggleValue(current.status, 'enabled'),
                }))
              }
            />
            <FilterChoice
              label={t('home.amlRuleDisabled')}
              checked={filters.status.includes('disabled')}
              onPress={() =>
                setFilters((current) => ({
                  ...current,
                  status: toggleValue(current.status, 'disabled'),
                }))
              }
            />
          </View>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlFilterDirection')}</SceneText>
            {directions.map((direction) => (
              <FilterChoice
                key={direction}
                label={t(SCOPE_LABEL_KEY[direction])}
                checked={filters.direction.includes(direction)}
                onPress={() =>
                  setFilters((current) => ({
                    ...current,
                    direction: toggleValue(current.direction, direction),
                  }))
                }
              />
            ))}
          </View>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlFilterCreator')}</SceneText>
            {creators.map((creator) => (
              <FilterChoice
                key={creator}
                label={creator}
                checked={filters.creator.includes(creator)}
                onPress={() =>
                  setFilters((current) => ({
                    ...current,
                    creator: toggleValue(current.creator, creator),
                  }))
                }
              />
            ))}
          </View>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlFilterWaas')}</SceneText>
            {waasProjects.map((project) => (
              <FilterChoice
                key={project}
                label={project}
                checked={filters.waas.includes(project)}
                onPress={() =>
                  setFilters((current) => ({
                    ...current,
                    waas: toggleValue(current.waas, project),
                  }))
                }
              />
            ))}
          </View>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlFilterWallet')}</SceneText>
            {wallets.map((wallet) => (
              <FilterChoice
                key={wallet}
                label={wallet}
                checked={filters.wallet.includes(wallet)}
                onPress={() =>
                  setFilters((current) => ({
                    ...current,
                    wallet: toggleValue(current.wallet, wallet),
                  }))
                }
              />
            ))}
          </View>
        </View>
      </EgSheets>

      <EgSheets
        visible={confirmVisible}
        onDismiss={onConfirmSheetDismiss}
        mode={mode}
        {...cregisEgSheetsScrollEdgeProps}
        detents={['medium']}
        initialDetent="medium"
        showTitle={false}
        showLeft={false}
        showRight={false}
        dismissible
        testID="aml-rule-verify-sheet"
        actions={
          <View style={{ gap: edsPx(spacing['spacing-3']), alignItems: 'stretch' }}>
            <EgDecorButton
              label={t('home.amlRuleToggleConfirmAction')}
              mode={mode}
              size="lg"
              figmaType="primary"
              onPress={confirmToggle}
              style={{ alignSelf: 'stretch' }}
              testID="aml-rule-toggle-confirm-action"
            />
            <EgDecorButton
              label={t('home.amlRuleToggleCancel')}
              mode={mode}
              size="lg"
              figmaType="secondary"
              onPress={closeVerify}
              style={{ alignSelf: 'stretch' }}
              testID="aml-rule-toggle-cancel"
            />
          </View>
        }
      >
        <SceneText variant="title" style={{ textAlign: 'center' }}>
          {pending?.next ? t('home.amlRuleToggleConfirmOn') : t('home.amlRuleToggleConfirmOff')}
        </SceneText>
      </EgSheets>
    </SceneScaffold>
  );
}
