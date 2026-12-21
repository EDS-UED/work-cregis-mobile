import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import Svg, { Path } from 'react-native-svg';

import { EgAvatar } from '@/eds/button-glass';
import { EgDivider, EgSymbol } from '@/eds/home-ui';
import { EgMenu } from '@/eds/menu';
import { EgInput } from '@/eds/input';
import { EgLink } from '@/eds/link-button';
import { EgDangerButton, EgDecorButton, EgOptionButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type {
  AmlCounterparty,
  AmlQueryComposition,
  AmlQueryDetail,
  AmlQueryWorkflowStep,
  AmlRiskSlice,
} from '@/scenes/aml/amlQueryDetailMock';
import type { AmlRiskRating } from '@/scenes/aml/amlQueryRecordsMock';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

type HandleAction = 'requery' | 'release' | 'reject';
type VerifyStep = 'confirm' | 'password' | null;

const PASSWORD_MASK = '•';
const COUNTERPARTY_PREVIEW_COUNT = 5;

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

const SLICE_COLOR = {
  danger: 'status-danger',
  warning: 'status-warning',
  neutral: 'stroke-base-tertiary',
} as const;

const CONFIRM_KEY = {
  requery: 'home.amlQueryDetailRequeryConfirm',
  release: 'home.amlQueryDetailReleaseConfirm',
  reject: 'home.amlQueryDetailRejectConfirm',
} as const;

function applyMaskedEdit(password: string, next: string): string {
  const masked = PASSWORD_MASK.repeat(password.length);
  if (next.startsWith(masked)) return password + next.slice(masked.length);
  if (next === masked.slice(0, next.length)) return password.slice(0, next.length);
  return password;
}

function fieldTrailing(trailing: ReactNode) {
  return { trailing } as object;
}

function FieldBlock({ label, children }: { label: string; children: ReactNode }) {
  const { spacing } = useEdsTheme();

  return (
    <View style={{ gap: edsPx(spacing['spacing-1']) }}>
      <SceneText variant="bodySmallSecondary">{label}</SceneText>
      {children}
    </View>
  );
}

function pieWedge(cx: number, cy: number, radius: number, start: number, end: number): string {
  const sweep = end - start;
  if (sweep >= Math.PI * 2 - 0.001) {
    return `M ${cx} ${cy - radius} A ${radius} ${radius} 0 1 1 ${cx - 0.01} ${cy - radius} Z`;
  }
  const x1 = cx + radius * Math.cos(start);
  const y1 = cy + radius * Math.sin(start);
  const x2 = cx + radius * Math.cos(end);
  const y2 = cy + radius * Math.sin(end);
  const large = sweep > Math.PI ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2} Z`;
}

function RiskPie({ slices }: { slices: AmlRiskSlice[] }) {
  const { colors, spacing } = useEdsTheme();
  const size =
    edsPx(spacing['spacing-12']) + edsPx(spacing['spacing-12']) + edsPx(spacing['spacing-10']);
  const radius = size / 2;
  let cursor = -Math.PI / 2;

  return (
    <Svg width={size} height={size}>
      {slices.map((slice) => {
        const sweep = (slice.percent / 100) * Math.PI * 2;
        const path = pieWedge(radius, radius, radius, cursor, cursor + sweep);
        cursor += sweep;
        return (
          <Path
            key={slice.id}
            d={path}
            fill={String(colors[SLICE_COLOR[slice.tone]])}
          />
        );
      })}
    </Svg>
  );
}

function SliceLegend({ slices }: { slices: AmlRiskSlice[] }) {
  const { colors, spacing } = useEdsTheme();
  const dot = edsPx(spacing['spacing-2']);

  return (
    <View style={{ flex: 1, minWidth: 0, gap: edsPx(spacing['spacing-2']) }}>
      {slices
        .filter((slice) => slice.tone !== 'neutral')
        .map((slice) => (
          <View
            key={slice.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: edsPx(spacing['spacing-2']),
            }}
          >
            <View
              style={{
                width: dot,
                height: dot,
                borderRadius: dot,
                backgroundColor: String(colors[SLICE_COLOR[slice.tone]]),
              }}
            />
            <SceneText variant="bodySmall" style={{ flex: 1 }} numberOfLines={2}>
              {slice.label}
            </SceneText>
            <SceneText variant="bodySmall">{`${slice.percent}%`}</SceneText>
          </View>
        ))}
    </View>
  );
}

function CompositionBlock({ groups }: { groups: AmlQueryComposition[] }) {
  const { t } = useTranslation();
  const { spacing } = useEdsTheme();
  const directionKey = {
    single: '',
    in: 'home.amlQueryDetailDirectionIn',
    out: 'home.amlQueryDetailDirectionOut',
  } as const;

  return (
    <View style={{ gap: edsPx(spacing['spacing-4']) }}>
      <SceneText variant="title">{t('home.amlQueryDetailComposition')}</SceneText>
      {groups.map((group) => (
        <View key={group.direction} style={{ gap: edsPx(spacing['spacing-3']) }}>
          {group.direction === 'single' ? null : (
            <SceneText variant="bodyMediumStrong">{t(directionKey[group.direction])}</SceneText>
          )}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: edsPx(spacing['spacing-4']),
            }}
          >
            <RiskPie slices={group.slices} />
            <SliceLegend slices={group.slices} />
          </View>
        </View>
      ))}
    </View>
  );
}

function CounterpartyInfoRow({ label, value }: { label: string; value: string }) {
  const { colors, spacing } = useEdsTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: edsPx(spacing['spacing-3']),
      }}
    >
      <SceneText variant="body" style={{ color: String(colors['text-base-secondary']) }}>
        {label}
      </SceneText>
      <SceneText variant="body" style={{ flex: 1, textAlign: 'right' }}>
        {value}
      </SceneText>
    </View>
  );
}

function CounterpartyCard({
  item,
  index,
  open,
  onToggle,
}: {
  item: AmlCounterparty;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  const { colors, mode, spacing } = useEdsTheme();
  const title = t('home.amlQueryDetailCounterparty', { index });
  const hint = t('home.amlQueryDetailCounterpartyHint');
  const [hintOpen, setHintOpen] = useState(false);
  const [titleRowHeight, setTitleRowHeight] = useState(0);
  const exposure = t(
    item.exposure === 'direct'
      ? 'home.amlQueryDetailExposureDirect'
      : 'home.amlQueryDetailExposureIndirect',
  );

  return (
    <View
      style={{
        gap: edsPx(spacing['spacing-2']),
        zIndex: hintOpen ? 1 : 0,
        elevation: hintOpen ? 1 : 0,
        overflow: 'visible',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: edsPx(spacing['spacing-2']),
          zIndex: hintOpen ? 1 : 0,
          elevation: hintOpen ? 1 : 0,
          overflow: 'visible',
        }}
      >
        <View style={{ flex: 1, minWidth: 0, overflow: 'visible' }}>
          <View
            onLayout={(event) => {
              const next = event.nativeEvent.layout.height;
              setTitleRowHeight((current) => (current === next ? current : next));
            }}
            style={{
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              gap: edsPx(spacing['spacing-1']),
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={title}
              accessibilityState={{ expanded: open }}
              onPress={onToggle}
            >
              <SceneText variant="bodySmallSecondary">{title}</SceneText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={hint}
              hitSlop={edsPx(spacing['spacing-2'])}
              onPress={() => setHintOpen((current) => !current)}
            >
              <EgSymbol
                name="eds-help"
                mode={mode}
                size="sm"
                strokeColorToken="text-base-tertiary"
                accessibilityLabel=""
              />
            </Pressable>
          </View>
          {hintOpen ? (
            <View
              style={{
                position: 'absolute',
                top: titleRowHeight + edsPx(spacing['spacing-1']),
                left: 0,
                zIndex: 1,
                maxWidth: edsPx(spacing['spacing-16']) * 4,
                paddingHorizontal: edsPx(spacing['spacing-3']),
                paddingVertical: edsPx(spacing['spacing-2']),
                borderRadius: edsPx(spacing['radius-md']),
                backgroundColor: String(colors['box-flotation']),
                boxShadow: `0 ${edsPx(spacing['depth-lg'])}px ${edsPx(spacing['blur-lg'])}px 0 ${String(colors['effect-vulvar-deep'])}`,
              }}
            >
              <SceneText variant="bodySmall">{hint}</SceneText>
            </View>
          ) : null}
          <Pressable
            style={{ marginTop: edsPx(spacing['spacing-1']) }}
            accessibilityRole="button"
            accessibilityLabel={item.entity}
            accessibilityState={{ expanded: open }}
            onPress={onToggle}
          >
            <SceneText variant="bodySemibold">{item.entity}</SceneText>
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={title}
          accessibilityState={{ expanded: open }}
          onPress={onToggle}
        >
          <EgSymbol
            name={open ? 'eds-arrow-up-mini-ios' : 'eds-arrow-down-mini-ios'}
            mode={mode}
            size="sm"
            strokeColorToken="text-base-tertiary"
            accessibilityLabel=""
          />
        </Pressable>
      </View>
      {open ? (
        <View
          style={{
            gap: edsPx(spacing['spacing-3']),
            padding: edsPx(spacing['spacing-4']),
            borderRadius: edsPx(spacing['radius-lg']),
            backgroundColor: String(colors['box-page-card']),
          }}
        >
          <CounterpartyInfoRow label={t('home.amlQueryDetailEntityName')} value={item.entity} />
          <CounterpartyInfoRow label={t('home.amlQueryDetailTag')} value={item.tag} />
          <CounterpartyInfoRow label={t('home.amlQueryDetailExposure')} value={exposure} />
          <CounterpartyInfoRow label={t('home.amlQueryDetailAmountUsd')} value={item.amountUsd} />
          <CounterpartyInfoRow
            label={t('home.amlQueryDetailContribution')}
            value={item.contribution}
          />
        </View>
      ) : null}
    </View>
  );
}

function Counterparties({ items }: { items: AmlCounterparty[] }) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const [openIds, setOpenIds] = useState<string[]>(items[0] ? [items[0].id] : []);
  const [showRest, setShowRest] = useState(false);
  const hidden = items.length > COUNTERPARTY_PREVIEW_COUNT;
  const visible = showRest ? items : items.slice(0, COUNTERPARTY_PREVIEW_COUNT);
  const toggleLabel = showRest ? t('home.collapse') : t('home.amlRuleCoinsExpand');

  return (
    <View style={{ gap: edsPx(spacing['spacing-3']) }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: edsPx(spacing['spacing-2']),
        }}
      >
        <SceneText variant="title" style={{ flex: 1 }}>
          {t('home.amlQueryDetailCounterparties')}
        </SceneText>
        <SceneText variant="bodySmallSecondary">
          {t('home.amlQueryDetailCounterpartyCount', { count: items.length })}
        </SceneText>
      </View>
      {visible.map((item, index) => (
        <CounterpartyCard
          key={item.id}
          item={item}
          index={index + 1}
          open={openIds.includes(item.id)}
          onToggle={() =>
            setOpenIds((current) =>
              current.includes(item.id)
                ? current.filter((id) => id !== item.id)
                : [...current, item.id],
            )
          }
        />
      ))}
      {hidden ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={toggleLabel}
          onPress={() => setShowRest((current) => !current)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'flex-start',
            gap: edsPx(spacing['spacing-05']),
          }}
        >
          <View pointerEvents="none">
            <EgLink mode={mode} size="sm" tone="brand" label={toggleLabel} />
          </View>
          <EgSymbol
            name={showRest ? 'eds-arrow-up-mini-ios' : 'eds-arrow-down-mini-ios'}
            mode={mode}
            size="sm"
            strokeColorToken="stroke-color-brand"
            accessibilityLabel=""
          />
        </Pressable>
      ) : null}
    </View>
  );
}

function CopyRow({
  label,
  value,
  onBlacklist,
}: {
  label: string;
  value: string;
  onBlacklist?: () => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();

  return (
    <FieldBlock label={label}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: edsPx(spacing['spacing-2']),
        }}
      >
        <SceneText variant="bodySemibold" style={{ flex: 1 }}>
          {value}
        </SceneText>
        {onBlacklist ? (
          <EgMenu
            mode={mode}
            placement="bottom"
            align="end"
            selectedId=""
            accessibilityLabel={`${t('home.amlCopy')} ${t('home.amlQueryDetailBlacklist')}`}
            items={[
              { id: 'copy', label: t('home.amlCopy') },
              { id: 'blacklist', label: t('home.amlQueryDetailBlacklist') },
            ]}
            onSelect={(id) => {
              if (id === 'copy') {
                void Clipboard.setStringAsync(value);
                return;
              }
              onBlacklist();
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
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('home.amlCopy')}
            hitSlop={edsPx(spacing['spacing-2'])}
            onPress={() => {
              void Clipboard.setStringAsync(value);
            }}
          >
            <EgSymbol
              name="eds-copy"
              mode={mode}
              size="sm"
              strokeColorToken="text-base-tertiary"
              accessibilityLabel=""
            />
          </Pressable>
        )}
      </View>
    </FieldBlock>
  );
}

function Workflow({ steps }: { steps: AmlQueryWorkflowStep[] }) {
  const { t } = useTranslation();
  const { colors, spacing } = useEdsTheme();

  return (
    <View style={{ gap: edsPx(spacing['spacing-3']) }}>
      <SceneText variant="bodyMediumStrong">{t('home.amlQueryDetailReviewSection')}</SceneText>
      {steps.map((step, index) => (
        <View
          key={step.id}
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: edsPx(spacing['spacing-2']),
          }}
        >
          <View style={{ alignItems: 'center' }}>
            <EgAvatar name={step.name} size="sm" accessibilityLabel={step.name} />
            {index < steps.length - 1 ? (
              <View
                style={{
                  width: edsPx(spacing['stroke-md']),
                  flex: 1,
                  minHeight: edsPx(spacing['spacing-4']),
                  backgroundColor: String(colors['stroke-base-tertiary']),
                }}
              />
            ) : null}
          </View>
          <View style={{ flex: 1, minWidth: 0, gap: edsPx(spacing['spacing-05']) }}>
            <SceneText variant="bodyMediumStrong">
              {`${t(step.kind === 'query' ? 'home.amlQueryDetailQuerier' : 'home.amlQueryDetailReviewer')} ${step.name}`}
            </SceneText>
            {step.result ? (
              <SceneText variant="bodySmall">
                {t('home.amlQueryDetailReviewResult', {
                  result: t(RISK_LABEL_KEY[step.result]),
                })}
              </SceneText>
            ) : null}
            <SceneText variant="bodySmallSecondary">{step.time}</SceneText>
          </View>
        </View>
      ))}
    </View>
  );
}

function RiskMark({ risk }: { risk: AmlRiskRating }) {
  const { t } = useTranslation();
  const { mode, colors, spacing } = useEdsTheme();
  const label = t(RISK_LABEL_KEY[risk]);

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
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
      <SceneText variant="bodySmall" style={{ color: String(colors[RISK_COLOR[risk]]) }}>
        {label}
      </SceneText>
    </View>
  );
}

type AmlQueryDetailSheetProps = {
  detail: AmlQueryDetail | null;
  onDismiss: () => void;
  onOpenBlacklist: (address: string) => void;
};

export function AmlQueryDetailSheet({
  detail,
  onDismiss,
  onOpenBlacklist,
}: AmlQueryDetailSheetProps) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const sectionGap = edsPx(spacing['spacing-4']);
  const detailId = detail?.recordId ?? null;
  const [boundId, setBoundId] = useState<string | null>(detailId);
  const [verifyStep, setVerifyStep] = useState<VerifyStep>(null);
  const [pendingAction, setPendingAction] = useState<HandleAction | null>(null);
  const [handled, setHandled] = useState<HandleAction | null>(null);
  const [password, setPassword] = useState('');
  const [passwordRevealed, setPasswordRevealed] = useState(false);

  if (detailId !== boundId) {
    setBoundId(detailId);
    setVerifyStep(null);
    setPendingAction(null);
    setHandled(null);
    setPassword('');
    setPasswordRevealed(false);
  }

  const closeVerify = () => {
    setVerifyStep(null);
    setPendingAction(null);
    setPassword('');
    setPasswordRevealed(false);
  };

  const confirmPassword = () => {
    if (!pendingAction || password.length === 0) return;
    setHandled(pendingAction);
    closeVerify();
  };

  const entityLine =
    detail && detail.tag.length > 0 ? `${detail.entity} | ${detail.tag}` : (detail?.entity ?? '');
  const standard =
    detail == null
      ? ''
      : detail.ruleName.length > 0
        ? t('home.amlQueryDetailStandardRule', { name: detail.ruleName })
        : t('home.amlQueryDetailStandardDefault');

  return (
    <>
      <EgSheets
        visible={detail != null}
        onDismiss={onDismiss}
        mode={mode}
        detents={['large']}
        initialDetent="large"
        title={t('home.amlRuleDetailTitle')}
        showTitle
        showLeft={false}
        showRight
        dismissible
        showActions={false}
        testID="aml-query-detail-sheet"
      >
        {detail ? (
          <View style={{ gap: sectionGap }}>
            <SceneText variant="title">{t('home.amlQueryDetailOverview')}</SceneText>
            <FieldBlock label={t('home.amlQueryDetailEntity')}>
              <SceneText variant="bodySemibold">{entityLine}</SceneText>
            </FieldBlock>
            <FieldBlock label={t('home.amlQueryDetailRisk')}>
              <RiskMark risk={detail.finalRisk} />
            </FieldBlock>
            <FieldBlock label={t('home.amlQueryDetailScore')}>
              <SceneText variant="bodySemibold">{detail.providerScore}</SceneText>
            </FieldBlock>
            <FieldBlock label={t('home.amlQueryDetailStandard')}>
              <SceneText variant="bodySemibold">{standard}</SceneText>
            </FieldBlock>
            {detail.layout === 'exception' ? null : (
              <FieldBlock label={t('home.amlQueryDetailProvider')}>
                <SceneText variant="bodySemibold">{detail.provider}</SceneText>
              </FieldBlock>
            )}
            {detail.layout === 'exception' ? null : <EgDivider variant="module" mode={mode} />}
            {detail.composition.length > 0 ? (
              <CompositionBlock groups={detail.composition} />
            ) : null}
            {detail.counterparties.length > 0 ? (
              <>
                <EgDivider variant="module" mode={mode} />
                <Counterparties key={detail.recordId} items={detail.counterparties} />
              </>
            ) : null}
            <EgDivider variant="module" mode={mode} />
            <View style={{ gap: edsPx(spacing['spacing-3']) }}>
              <SceneText variant="title">{t('home.amlQueryDetailAudit')}</SceneText>
              <SceneText variant="bodySmallSecondary">{t('home.amlQueryDetailOnchain')}</SceneText>
              {detail.sender ? (
                <CopyRow
                  label={t('home.amlQueryDetailSender')}
                  value={detail.sender}
                  onBlacklist={() => onOpenBlacklist(detail.sender ?? '')}
                />
              ) : null}
              {detail.receiver ? (
                <CopyRow label={t('home.amlQueryDetailReceiver')} value={detail.receiver} />
              ) : null}
              {detail.txHash ? (
                <CopyRow label={t('home.amlQueryDetailTx')} value={detail.txHash} />
              ) : null}
              {detail.amount ? (
                <FieldBlock label={t('home.amlQueryDetailAmount')}>
                  <SceneText variant="bodySemibold">{detail.amount}</SceneText>
                </FieldBlock>
              ) : null}
              {detail.currency ? (
                <FieldBlock label={t('home.amlQueryDetailCurrency')}>
                  <SceneText variant="bodySemibold">{detail.currency}</SceneText>
                </FieldBlock>
              ) : null}
              {detail.network ? (
                <FieldBlock label={t('home.amlQueryDetailNetwork')}>
                  <SceneText variant="bodySemibold">{detail.network}</SceneText>
                </FieldBlock>
              ) : null}
              {detail.address ? (
                <CopyRow
                  label={t('home.amlQueryDetailAddress')}
                  value={detail.address}
                  onBlacklist={() => onOpenBlacklist(detail.address ?? '')}
                />
              ) : null}
              {detail.ticket ? (
                <FieldBlock label={t('home.amlQueryDetailTicket')}>
                  <SceneText variant="bodySemibold">{detail.ticket}</SceneText>
                </FieldBlock>
              ) : null}
              <Workflow steps={detail.workflow} />
            </View>
            {detail.layout === 'exception' ? (
              <>
                <EgDivider variant="module" mode={mode} />
                <View style={{ gap: edsPx(spacing['spacing-3']) }}>
                  <SceneText variant="title">{t('home.amlQueryDetailHandle')}</SceneText>
                  <EgDecorButton
                    label={t('home.amlQueryDetailRequery')}
                    mode={mode}
                    size="lg"
                    figmaType="primary"
                    disabled={handled != null}
                    onPress={() => {
                      setPendingAction('requery');
                      setVerifyStep('confirm');
                    }}
                    style={{ alignSelf: 'stretch' }}
                    testID="aml-query-handle-requery"
                  />
                  <View
                    style={{
                      flexDirection: 'row',
                      gap: edsPx(spacing['spacing-3']),
                    }}
                  >
                    <EgOptionButton
                      label={t('home.amlQueryDetailRelease')}
                      mode={mode}
                      size="lg"
                      figmaType="secondary"
                      disabled={handled != null}
                      onPress={() => {
                        setPendingAction('release');
                        setVerifyStep('confirm');
                      }}
                      style={{ flex: 1, alignSelf: 'stretch' }}
                      testID="aml-query-handle-release"
                    />
                    <EgDangerButton
                      label={t('home.amlQueryDetailReject')}
                      mode={mode}
                      size="lg"
                      figmaType="secondary"
                      disabled={handled != null}
                      onPress={() => {
                        setPendingAction('reject');
                        setVerifyStep('confirm');
                      }}
                      style={{ flex: 1, alignSelf: 'stretch' }}
                      testID="aml-query-handle-reject"
                    />
                  </View>
                </View>
              </>
            ) : null}
          </View>
        ) : null}
      </EgSheets>
      <EgSheets
        visible={detail != null && verifyStep != null}
        onDismiss={closeVerify}
        mode={mode}
        showTitle={false}
        showLeft={false}
        showRight={verifyStep === 'password'}
        dismissible
        detents={['medium']}
        initialDetent="medium"
        testID="aml-query-detail-verify-sheet"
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
              testID="aml-query-detail-password-confirm"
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
              />
              <EgDecorButton
                label={t('home.amlRuleToggleCancel')}
                mode={mode}
                size="lg"
                figmaType="secondary"
                onPress={closeVerify}
                style={{ alignSelf: 'stretch' }}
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
                value={passwordRevealed ? password : PASSWORD_MASK.repeat(password.length)}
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
          <SceneText variant="body" style={{ textAlign: 'center' }}>
            {pendingAction ? t(CONFIRM_KEY[pendingAction]) : ''}
          </SceneText>
        )}
      </EgSheets>
    </>
  );
}
