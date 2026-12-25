import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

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
import { EgSheets } from '@/eds/sheets';
import { EgTag } from '@/eds/tag';
import { EgCheckbox } from '@/eds/toggle';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { AmlQueryDetailSheet } from '@/scenes/aml/AmlQueryDetailSheet';
import { resolveAmlQueryDetail } from '@/scenes/aml/amlQueryDetailMock';
import { AmlRiskNavListButton } from '@/scenes/aml/AmlRiskNavListButton';
import { AmlPinnedChrome } from '@/scenes/aml/AmlSectionSwitch';
import {
  AML_QUERY_RECORDS,
  amlQueryDisplayedRisk,
  type AmlQueryRecord,
  type AmlQueryType,
  type AmlRiskRating,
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
  queryType: AmlQueryType[];
  provider: string[];
  risk: AmlRiskRating[];
  review: Array<'yes' | 'no'>;
  start: string;
  end: string;
};

const EMPTY_FILTERS: QueryFilters = {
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
  const { mode, spacing } = useEdsTheme();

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
export function AmlQueryRecordsScene() {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const [query, setQuery] = useState('');
  const [detailId, setDetailId] = useState<string | null>(null);
  const [filters, setFilters] = useState<QueryFilters>(EMPTY_FILTERS);
  const [filterVisible, setFilterVisible] = useState(false);
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const openFilter = useCallback(() => setFilterVisible(true), []);
  const gap = edsPx(spacing['spacing-2']);
  const providers = useMemo(
    () => [...new Set(AML_QUERY_RECORDS.map((record) => record.provider))],
    [],
  );

  const records = useMemo(() => {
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
      if (!matchesSelection(filters.queryType, record.queryType)) return false;
      if (!matchesSelection(filters.provider, record.provider)) return false;
      if (!matchesSelection(filters.risk, amlQueryDisplayedRisk(record))) return false;
      const review = record.manualReview ? 'yes' : 'no';
      if (!matchesSelection(filters.review, review)) return false;
      const day = filterDateKey(record.time.slice(0, 10));
      if (start && (!day || day < start)) return false;
      if (end && (!day || day > end)) return false;
      return true;
    });
    return [...matched].sort((a, b) => (a.time < b.time ? 1 : -1));
  }, [filters, query]);

  useLayoutEffect(() => {
    if (!nativeNavBar) return;
    navigation.setOptions({
      unstable_headerRightItems: () => [
        egNavBarNativeStackHeaderGlassItem(<AmlRiskNavListButton onPress={openFilter} />),
      ],
    });
  }, [nativeNavBar, navigation, openFilter]);

  return (
    <SceneScaffold
      title={t('home.quickServiceAmlQueryRecord')}
      showNavBack
      overlayNavTrailing={
        nativeNavBar ? undefined : <AmlRiskNavListButton onPress={openFilter} />
      }
      pinnedHeader={
        <AmlPinnedChrome
          selected="records"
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
        testID="aml-query-filter-sheet"
      >
        <View style={{ gap: edsPx(spacing['spacing-5']) }}>
          <View style={{ gap }}>
            <SceneText variant="bodyMediumStrong">{t('home.amlQueryFilterType')}</SceneText>
            {(['manual', 'auto'] as const).map((type) => (
              <FilterChoice
                key={type}
                label={t(type === 'manual' ? 'home.amlManual' : 'home.amlQueryTypeAuto')}
                checked={filters.queryType.includes(type)}
                onPress={() =>
                  setFilters((current) => ({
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
            <SceneText variant="bodyMediumStrong">{t('home.amlQueryFilterRisk')}</SceneText>
            {(['safe', 'medium', 'high'] as const).map((risk) => (
              <FilterChoice
                key={risk}
                label={t(RISK_LABEL_KEY[risk])}
                checked={filters.risk.includes(risk)}
                onPress={() =>
                  setFilters((current) => ({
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
                checked={filters.review.includes(review)}
                onPress={() =>
                  setFilters((current) => ({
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
                value={filters.start}
                placeholder={t('home.amlQueryFilterTimePlaceholder')}
                accessibilityLabel={t('home.amlQueryFilterTimeStart')}
                onChangeText={(start) => setFilters((current) => ({ ...current, start }))}
              />
            </View>
            <View style={{ gap: edsPx(spacing['spacing-1']) }}>
              <SceneText variant="bodySmallSecondary">{t('home.amlQueryFilterTimeEnd')}</SceneText>
              <EgInput
                mode={mode}
                value={filters.end}
                placeholder={t('home.amlQueryFilterTimePlaceholder')}
                accessibilityLabel={t('home.amlQueryFilterTimeEnd')}
                onChangeText={(end) => setFilters((current) => ({ ...current, end }))}
              />
            </View>
          </View>
        </View>
      </EgSheets>
    </SceneScaffold>
  );
}
