import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  EgDataList,
  EgDataListRow,
  EgDataListSubText,
} from '@/eds/data-list';
import { EgSymbol } from '@/eds/home-ui';
import { EgInput } from '@/eds/input';
import {
  egNavBarNativeStackHeaderGlassItem,
  shouldUseEgNavBarNativeStack,
} from '@/eds/nav-bar';
import { EgDecorButton, EgOptionButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { EgTag } from '@/eds/tag';
import { EgCheckbox } from '@/eds/toggle';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { AmlQueryDetailSheet } from '@/scenes/aml/AmlQueryDetailSheet';
import { resolveAmlQueryDetail } from '@/scenes/aml/amlQueryDetailMock';
import { useAmlQaEmpty } from '@/scenes/aml/amlQaEmpty';
import { AmlRiskNavListButton } from '@/scenes/aml/AmlRiskNavListButton';
import { AmlPinnedChrome, type AmlSection } from '@/scenes/aml/AmlSectionSwitch';
import { HomeTodoEmptyState } from '@/scenes/home/HomeTodoEmptyState';
import {
  AML_QUERY_RECORDS,
  amlQueryDisplayedRisk,
  amlQueryRiskFilter,
  type AmlQueryRecord,
  type AmlQueryTargetKind,
  type AmlQueryType,
  type AmlRiskFilter,
} from '@/scenes/aml/amlQueryRecordsMock';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import type { HomeStackParamList } from '@/navigation/types';
import { edsPx } from '@/utils/edsTheme';
import { formatMobileDateTime } from '@/utils/formatMobileDateTime';

const RISK_LABEL_KEY = {
  safe: 'home.amlSafe',
  medium: 'home.amlRiskMedium',
  high: 'home.amlRiskHigh',
  exception: 'home.amlQueryDetailException',
} as const;

const RISK_FILTER_OPTIONS: AmlRiskFilter[] = ['safe', 'medium', 'high', 'exception', 'handled'];

const RISK_ICON = {
  safe: 'eds-enable-fill',
  medium: 'eds-warning-fill',
  high: 'eds-warning-fill',
  exception: 'eds-warning-fill',
} as const;

const RISK_COLOR = {
  safe: 'status-success',
  medium: 'status-warning',
  high: 'status-danger',
  exception: 'text-base-secondary',
} as const;

type QueryFilters = {
  targetKind: AmlQueryTargetKind[];
  queryType: AmlQueryType[];
  provider: string[];
  risk: AmlRiskFilter[];
  review: Array<'yes' | 'no'>;
  start: string;
  end: string;
};

const EMPTY_FILTERS: QueryFilters = {
  targetKind: [],
  queryType: [],
  provider: [],
  risk: [],
  review: [],
  start: '',
  end: '',
};

function toggleValue<T extends string>(selected: T[], value: T): T[] {
  return selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value];
}

function matchesSelection<T extends string>(selected: T[], value: T): boolean {
  return selected.length === 0 || selected.includes(value);
}

/** `yyyy/MM/dd` 或 `yyyy-MM-dd`。未写完则不参与筛选。 */
function filterDateKey(value: string): string | null {
  const match = value.trim().match(/^(\d{4})[/-](\d{2})[/-](\d{2})$/);
  if (!match) return null;
  return `${match[1]}-${match[2]}-${match[3]}`;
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
  const { mode, spacing, colors } = useEdsTheme();
  const brand = String(colors['material-brand']);

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: edsPx(spacing['spacing-2']),
      }}
    >
      <EgCheckbox
        mode={mode}
        checked={checked}
        onCheckedChange={() => onPress()}
        accessibilityLabel={label}
        style={{
          // EgCheckbox 默认 radius-xs（12）在 20 方框上接近正圆，多选筛选收成方形。
          borderRadius: edsPx(spacing['spacing-1']),
          ...(checked ? { backgroundColor: brand, borderColor: brand } : null),
        }}
      />
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
        <SceneText variant="body">{label}</SceneText>
      </Pressable>
    </View>
  );
}

function AmlQueryRecordRow({
  record,
  onOpen,
}: {
  record: AmlQueryRecord;
  onOpen?: () => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing, colors } = useEdsTheme();
  const layout = useMemo(() => {
    const base = getDataListRowLayout(spacing);
    return { ...base, marginH: 0, padH: 0 };
  }, [spacing]);
  const typeLabel = t(record.queryType === 'manual' ? 'home.amlManual' : 'home.amlQueryTypeAuto');
  const risk = amlQueryDisplayedRisk(record);
  const riskLabel = t(RISK_LABEL_KEY[risk]);
  const place = record.targetKind === 'address' ? record.network : record.currency;
  const riskColor = String(colors[RISK_COLOR[risk]]);

  return (
    <EgDataListRow
      mode={mode}
      axis="row"
      layout={layout}
      gap={layout.contentSlotGap}
      interactive={onOpen != null}
      onPress={onOpen}
      contentStyle={{ alignItems: 'flex-start' }}
      accessibilityLabel={`${record.target} ${place} ${typeLabel} ${riskLabel} ${record.provider} ${record.operator}`}
    >
      <View style={{ flex: 1, minWidth: 0, gap: layout.titleSubGap }}>
        <View style={{ gap: edsPx(spacing['spacing-1']) }}>
          <EgTag
            family="colorful"
            colorfulStyle={record.queryType === 'manual' ? 'lilac' : 'grass'}
            size="sm"
            mode={mode}
            label={typeLabel}
            accessibilityLabel={typeLabel}
          />
          <SceneText variant="bodySemibold">
            {record.target}
            <View style={{ width: edsPx(spacing['spacing-1']) }} />
            <EgTag
              family="system"
              variant="stroke-subtle"
              size="sm"
              rowAlign
              mode={mode}
              label={place}
              accessibilityLabel={place}
            />
          </SceneText>
        </View>
        <EgDataListSubText
          mode={mode}
          segmentA={record.provider}
          segmentB=""
          numberOfLines={1}
        />
        <EgDataListSubText
          mode={mode}
          segmentSymbol={{ name: record.operator }}
          segmentA={`${record.operator} | ${formatMobileDateTime(record.time)}`}
          segmentB=""
          numberOfLines={1}
        />
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: edsPx(spacing['spacing-1']),
        }}
      >
        <EgSymbol
          name={RISK_ICON[risk]}
          mode={mode}
          size="sm"
          fillTone="primary"
          strokeColorToken={RISK_COLOR[risk]}
          accessibilityLabel=""
        />
        <SceneText variant="bodySmall" style={{ color: riskColor }}>
          {riskLabel}
        </SceneText>
      </View>
    </EgDataListRow>
  );
}

/** 快捷服务「AML查询记录」。 */
export function AmlQueryRecordsScene({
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
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const [query, setQuery] = useState('');
  const [detailId, setDetailId] = useState<string | null>(null);
  const [filters, setFilters] = useState<QueryFilters>(EMPTY_FILTERS);
  const [draft, setDraft] = useState<QueryFilters>(EMPTY_FILTERS);
  const [filterVisible, setFilterVisible] = useState(false);
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const qaEmpty = useAmlQaEmpty();
  const openFilter = useCallback(() => {
    setDraft(filters);
    setFilterVisible(true);
  }, [filters]);
  const closeFilter = () => {
    Keyboard.dismiss();
    setFilterVisible(false);
  };
  const resetFilter = () => {
    Keyboard.dismiss();
    setDraft(EMPTY_FILTERS);
  };
  const applyFilter = () => {
    setFilters(draft);
    closeFilter();
  };
  const gap = edsPx(spacing['spacing-2']);
  const manualQueryLabel = t('home.amlManualQuery');
  const manualQueryButtonHeight = edsPx(spacing['button-lg']);
  const manualQueryDockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const providers = useMemo(
    () => [...new Set(AML_QUERY_RECORDS.map((record) => record.provider))],
    [],
  );

  const records = useMemo(() => {
    if (qaEmpty) return [];
    const q = query.trim().toLowerCase();
    const start = filterDateKey(filters.start);
    const end = filterDateKey(filters.end);
    const matched = AML_QUERY_RECORDS.filter((record) => {
      if (
        q &&
        !`${record.target} ${record.network} ${record.currency} ${record.operator} ${record.provider} ${record.time}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      if (!matchesSelection(filters.targetKind, record.targetKind)) return false;
      if (!matchesSelection(filters.queryType, record.queryType)) return false;
      if (!matchesSelection(filters.provider, record.provider)) return false;
      if (!matchesSelection(filters.risk, amlQueryRiskFilter(record))) return false;
      const review = record.manualReview ? 'yes' : 'no';
      if (!matchesSelection(filters.review, review)) return false;
      const day = filterDateKey(record.time.slice(0, 10));
      if (start && (!day || day < start)) return false;
      if (end && (!day || day > end)) return false;
      return true;
    });
    return [...matched].sort((a, b) => (a.time < b.time ? 1 : -1));
  }, [filters, qaEmpty, query]);

  useLayoutEffect(() => {
    if (!active) return;
    navigation.setOptions({
      title: t('home.amlPageTitle'),
      ...(nativeNavBar
        ? {
            unstable_headerRightItems: () => [
              egNavBarNativeStackHeaderGlassItem(<AmlRiskNavListButton onPress={openFilter} />),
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
      contentPaddingBottom={manualQueryButtonHeight + edsPx(spacing['spacing-5'])}
      overlayNavTrailing={
        nativeNavBar ? undefined : <AmlRiskNavListButton onPress={openFilter} />
      }
      fixedBottomChrome={
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: edsPx(spacing['spacing-7']),
            paddingBottom: manualQueryDockBottom,
          }}
        >
          <EgDecorButton
            label={manualQueryLabel}
            mode={mode}
            size="lg"
            figmaType="primary"
            accessibilityLabel={manualQueryLabel}
            onPress={() => navigation.navigate('AmlManualQuery')}
            style={{ alignSelf: 'stretch' }}
            testID="aml-manual-query"
          />
        </View>
      }
      pinnedHeader={
        <AmlPinnedChrome
          selected={section}
          onSelectSection={onSectionChange}
          query={query}
          onChangeQuery={setQuery}
          placeholder={t('home.amlSearchPlaceholder')}
          searchTestID="aml-query-search"
        />
      }
    >
      <EgDataList sceneContentInset={0} accessibilityLabel={t('home.amlQueryRecords')}>
        {records.map((record) => (
          <AmlQueryRecordRow
            key={record.id}
            record={record}
            onOpen={() => setDetailId(record.id)}
          />
        ))}
      </EgDataList>
      <AmlQueryDetailSheet
        detail={detailId ? resolveAmlQueryDetail(detailId) : null}
        onDismiss={() => setDetailId(null)}
        onOpenBlacklist={(address) => {
          setDetailId(null);
          navigation.navigate('Blacklist', { address });
        }}
      />
      <EgSheets
        visible={filterVisible}
        onDismiss={closeFilter}
        mode={mode}
        {...cregisEgSheetsScrollEdgeProps}
        detents={['large']}
        initialDetent="large"
        title={t('home.amlFilterTitle')}
        showTitle
        showLeft={false}
        showRight
        dismissible
        showActions
        actions={
          <View
            style={{
              flexDirection: 'row',
              alignSelf: 'stretch',
              width: '100%',
              gap: edsPx(spacing['spacing-3']),
            }}
          >
            <View style={{ flex: 1, minWidth: 0 }}>
              <EgOptionButton
                label={t('home.whitelistFilterReset')}
                mode={mode}
                size="lg"
                figmaType="secondary"
                accessibilityLabel={t('home.whitelistFilterReset')}
                onPress={resetFilter}
                style={{ alignSelf: 'stretch', width: '100%' }}
                testID="aml-query-filter-reset"
              />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <EgDecorButton
                label={t('home.whitelistFilterApply')}
                mode={mode}
                size="lg"
                figmaType="primary"
                accessibilityLabel={t('home.whitelistFilterApply')}
                onPress={applyFilter}
                style={{ alignSelf: 'stretch', width: '100%' }}
                testID="aml-query-filter-apply"
              />
            </View>
          </View>
        }
        testID="aml-query-filter-sheet"
      >
        <View style={{ gap: edsPx(spacing['spacing-5']) }}>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlQueryFilterTarget')}</SceneText>
            {(['address', 'transaction'] as const).map((kind) => (
              <FilterChoice
                key={kind}
                label={t(
                  kind === 'address'
                    ? 'home.whitelistFilterAddress'
                    : 'home.quickServiceSectionTransfer',
                )}
                checked={draft.targetKind.includes(kind)}
                onPress={() =>
                  setDraft((current) => ({
                    ...current,
                    targetKind: toggleValue(current.targetKind, kind),
                  }))
                }
              />
            ))}
          </View>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlQueryFilterType')}</SceneText>
            {(['manual', 'auto'] as const).map((type) => (
              <FilterChoice
                key={type}
                label={t(type === 'manual' ? 'home.amlManual' : 'home.amlQueryTypeAuto')}
                checked={draft.queryType.includes(type)}
                onPress={() =>
                  setDraft((current) => ({
                    ...current,
                    queryType: toggleValue(current.queryType, type),
                  }))
                }
              />
            ))}
          </View>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlFilterProvider')}</SceneText>
            {providers.map((provider) => (
              <FilterChoice
                key={provider}
                label={provider}
                checked={draft.provider.includes(provider)}
                onPress={() =>
                  setDraft((current) => ({
                    ...current,
                    provider: toggleValue(current.provider, provider),
                  }))
                }
              />
            ))}
          </View>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlQueryFilterRisk')}</SceneText>
            {RISK_FILTER_OPTIONS.map((risk) => (
              <FilterChoice
                key={risk}
                label={t(risk === 'handled' ? 'home.amlQueryFilterRiskHandled' : RISK_LABEL_KEY[risk])}
                checked={draft.risk.includes(risk)}
                onPress={() =>
                  setDraft((current) => ({
                    ...current,
                    risk: toggleValue(current.risk, risk),
                  }))
                }
              />
            ))}
          </View>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlQueryFilterReview')}</SceneText>
            {(['yes', 'no'] as const).map((review) => (
              <FilterChoice
                key={review}
                label={t(review === 'yes' ? 'home.amlQueryReviewYes' : 'home.amlQueryReviewNo')}
                checked={draft.review.includes(review)}
                onPress={() =>
                  setDraft((current) => ({
                    ...current,
                    review: toggleValue(current.review, review),
                  }))
                }
              />
            ))}
          </View>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlQueryFilterTime')}</SceneText>
            <View style={{ gap: edsPx(spacing['spacing-1']) }}>
              <SceneText variant="bodySmallSecondary">{t('home.amlQueryFilterTimeStart')}</SceneText>
              <EgInput
                mode={mode}
                value={draft.start}
                placeholder={t('home.amlQueryFilterTimePlaceholder')}
                accessibilityLabel={t('home.amlQueryFilterTimeStart')}
                onChangeText={(start) => setDraft((current) => ({ ...current, start }))}
              />
            </View>
            <View style={{ gap: edsPx(spacing['spacing-1']) }}>
              <SceneText variant="bodySmallSecondary">{t('home.amlQueryFilterTimeEnd')}</SceneText>
              <EgInput
                mode={mode}
                value={draft.end}
                placeholder={t('home.amlQueryFilterTimePlaceholder')}
                accessibilityLabel={t('home.amlQueryFilterTimeEnd')}
                onChangeText={(end) => setDraft((current) => ({ ...current, end }))}
              />
            </View>
          </View>
        </View>
      </EgSheets>
    </SceneScaffold>
  );
}
