import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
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
import { EgInput } from '@/eds/input';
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
import { AmlPinnedChrome } from '@/scenes/aml/AmlSectionSwitch';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import {
  egDataListGraphicIconSymbolPx,
  egDataListGraphicSlotPx,
} from '@/scenes/shared/egDataListGraphicMetrics';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

const SCOPE_LABEL_KEY: Record<AmlRuleScope, AmlAutoRule['nameKey']> = {
  manualOut: 'home.amlRuleScopeManualOut',
  apiWithdraw: 'home.amlRuleScopeApiWithdraw',
  apiDeposit: 'home.amlRuleScopeApiDeposit',
};

const MASK = '•';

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

function applyMaskedEdit(password: string, next: string): string {
  const masked = MASK.repeat(password.length);
  if (next.startsWith(masked)) {
    return password + next.slice(masked.length);
  }
  if (next === masked.slice(0, next.length)) {
    return password.slice(0, next.length);
  }
  return password;
}

function fieldTrailing(trailing: ReactNode) {
  return { trailing } as object;
}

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
          segmentA={`${t('home.amlRuleCreatedAt')}${rule.createdAt}`}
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
        forceRnImplementation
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
export function AmlAutoRulesScene() {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<RuleFilters>(EMPTY_FILTERS);
  const [filterVisible, setFilterVisible] = useState(false);
  const [enabledById, setEnabledById] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(AML_AUTO_RULES.map((rule) => [rule.id, rule.enabled])),
  );
  const [pending, setPending] = useState<PendingToggle | null>(null);
  const [verifyStep, setVerifyStep] = useState<'confirm' | 'password' | null>(null);
  const [password, setPassword] = useState('');
  const [passwordRevealed, setPasswordRevealed] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const navigation = useNavigation();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const openFilter = useCallback(() => setFilterVisible(true), []);

  const gap = edsPx(spacing['spacing-2']);
  const sectionGap = edsPx(spacing['spacing-2']);

  const providers = useMemo(() => uniqueValues(AML_AUTO_RULES.map((rule) => rule.provider)), []);
  const creators = useMemo(() => uniqueValues(AML_AUTO_RULES.map((rule) => rule.creator)), []);
  const waasProjects = useMemo(() => uniqueValues(AML_AUTO_RULES.map((rule) => rule.waasProject)), []);
  const wallets = useMemo(() => uniqueValues(AML_AUTO_RULES.map((rule) => rule.wallet)), []);
  const directions: AmlRuleScope[] = ['manualOut', 'apiWithdraw', 'apiDeposit'];

  const rules = useMemo(() => {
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
  }, [enabledById, filters, query, t]);

  const closeVerify = () => {
    setPending(null);
    setVerifyStep(null);
    setPassword('');
    setPasswordRevealed(false);
  };

  useLayoutEffect(() => {
    if (!nativeNavBar) return;
    navigation.setOptions({
      unstable_headerRightItems: () => [
        egNavBarNativeStackHeaderGlassItem(<AmlRulesFilterNavButton onPress={openFilter} />),
      ],
    });
  }, [nativeNavBar, navigation, openFilter]);

  const confirmPassword = () => {
    if (!pending || password.length === 0) return;
    setEnabledById((current) => ({ ...current, [pending.id]: pending.next }));
    closeVerify();
  };

  return (
    <SceneScaffold
      title={t('home.quickServiceAmlAutoRule')}
      showNavBack
      overlayNavTrailing={
        nativeNavBar ? undefined : <AmlRulesFilterNavButton onPress={openFilter} />
      }
      pinnedHeader={
        <AmlPinnedChrome
          selected="rules"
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
              setVerifyStep('confirm');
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
        visible={verifyStep != null}
        onDismiss={closeVerify}
        mode={mode}
        detents={['medium']}
        initialDetent="medium"
        showTitle={false}
        showLeft={false}
        showRight={verifyStep === 'password'}
        dismissible
        testID="aml-rule-verify-sheet"
        actions={
          verifyStep === 'password' ? (
            <EgDecorButton
              label={t('profile.googleAuthPasswordConfirm')}
              mode={mode}
              size="lg"
              figmaType="primary"
              disabled={password.length === 0}
              onPress={confirmPassword}
              style={{ alignSelf: 'stretch' }}
              testID="aml-rule-password-confirm"
            />
          ) : (
            <View style={{ gap: edsPx(spacing['spacing-3']), alignItems: 'stretch' }}>
              <EgDecorButton
                label={t('home.amlRuleToggleConfirmAction')}
                mode={mode}
                size="lg"
                figmaType="primary"
                onPress={() => {
                  setPassword('');
                  setPasswordRevealed(false);
                  setVerifyStep('password');
                }}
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
          )
        }
      >
        {verifyStep === 'password' ? (
          <View style={{ alignItems: 'center', alignSelf: 'stretch', gap: edsPx(spacing['spacing-4']) }}>
            <SceneText variant="title" style={{ textAlign: 'center' }}>
              {t('profile.googleAuthPasswordTitle')}
            </SceneText>
            <View style={{ alignSelf: 'stretch' }}>
              <EgInput
                mode={mode}
                size="xl"
                autoFocus
                value={passwordRevealed ? password : MASK.repeat(password.length)}
                placeholder={t('profile.googleAuthPasswordPlaceholder')}
                showClear={false}
                onChangeText={(text) =>
                  setPassword(passwordRevealed ? text : applyMaskedEdit(password, text))
                }
                {...fieldTrailing(
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('profile.googleAuthPasswordPlaceholder')}
                    onPress={() => setPasswordRevealed((current) => !current)}
                    hitSlop={edsPx(spacing['spacing-2'])}
                  >
                    <EgSymbol
                      name={passwordRevealed ? 'eds-eye' : 'eds-close-eye'}
                      mode={mode}
                      size="md"
                      strokeColorToken="text-base-tertiary"
                      accessibilityLabel=""
                    />
                  </Pressable>,
                )}
              />
            </View>
          </View>
        ) : (
          <SceneText variant="title" style={{ textAlign: 'center' }}>
            {pending?.next ? t('home.amlRuleToggleConfirmOn') : t('home.amlRuleToggleConfirmOff')}
          </SceneText>
        )}
      </EgSheets>
    </SceneScaffold>
  );
}
