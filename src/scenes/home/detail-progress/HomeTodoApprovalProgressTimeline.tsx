import { Fragment, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgAvatar } from '@/eds/button-glass';
import { EgDivider } from '@/eds/home-ui';
import { EgSymbol } from '@/eds/home-ui';
import { useThemeColors } from '@/hooks/useEffectiveTheme';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { ApprovalProgressMember } from '@/scenes/home/detail-progress/approvalProgressMember.types';
import type { DetailApprovalProgressStep } from '@/scenes/home/detail-progress/detailApprovalProgress.types';
import { resolveDetailApprovalProgressMarkerVisual } from '@/scenes/home/detail-progress/resolveDetailApprovalProgressMarkerVisual';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

function progressTitleLabel(title: string, t: (key: string) => string): string {
  switch (title) {
    case 'Submitted Request':
      return t('home.todoProgressTitleSubmittedRequest');
    case 'Approval action':
      return t('home.todoProgressTitleApprovalAction');
    case 'Sign':
      return t('home.todoProgressTitleSign');
    case 'Withdraw':
      return t('home.todoProgressTitleWithdraw');
    default:
      return title;
  }
}

function ProgressMarker({
  step,
  mode,
}: {
  step: DetailApprovalProgressStep;
  mode: ReturnType<typeof useEdsTheme>['mode'];
}) {
  const colors = useThemeColors();
  const { spacing } = useEdsTheme();
  const visual = resolveDetailApprovalProgressMarkerVisual(step);
  const markerPx = edsPx(spacing['symbol-md']);

  const backgroundColor = (() => {
    if (visual === 'completed') return String(colors['status-success']);
    if (visual === 'processing') return String(colors['stroke-color-warning']);
    if (visual === 'rejected') return String(colors['status-danger']);
    if (visual === 'withdrawn') return String(colors['material-base-tertiary']);
    return 'transparent';
  })();

  const borderWidth = visual === 'default' ? edsPx(spacing['stroke-md']) : 0;
  const borderColor = String(colors['stroke-outline-shallow']);

  return (
    <View
      style={{
        width: markerPx,
        height: markerPx,
        borderRadius: edsPx(spacing['radius-full']),
        backgroundColor,
        borderWidth,
        borderColor,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {visual === 'completed' ? (
        <EgSymbol
          name="eds-tick-mini"
          mode={mode}
          displayPx={edsPx(spacing['symbol-sm'])}
          strokeColorToken="stroke-same-white-primary"
          accessibilityLabel=""
        />
      ) : visual === 'rejected' ? (
        <EgSymbol
          name="eds-close-mini"
          mode={mode}
          displayPx={edsPx(spacing['symbol-sm'])}
          strokeColorToken="stroke-same-white-primary"
          accessibilityLabel=""
        />
      ) : visual === 'processing' ? (
        <View
          style={{
            width: 7,
            height: 7,
            borderRadius: edsPx(spacing['radius-full']),
            borderWidth: 1.6,
            borderColor: String(colors['stroke-same-white-primary']),
          }}
        />
      ) : null}
    </View>
  );
}

function MemberDeviceInfoIcon({
  member,
  mode,
}: {
  member: ApprovalProgressMember;
  mode: ReturnType<typeof useEdsTheme>['mode'];
}) {
  const info = member.deviceInfo;
  if (!info) return null;

  const label = `${info.deviceType} · ${info.deviceId} · IP ${info.ip}`;
  return (
    <EgSymbol
      name="eds-information"
      mode={mode}
      size="xs"
      strokeColorToken="text-base-tertiary"
      accessibilityLabel={label}
    />
  );
}

function MemberRow({
  member,
  listKey,
  mode,
  presentation,
}: {
  member: ApprovalProgressMember;
  listKey: string;
  mode: ReturnType<typeof useEdsTheme>['mode'];
  presentation: DetailApprovalProgressStep['memberPresentation'];
}) {
  const { spacing, colors } = useEdsTheme();
  const displayName = member.avatarVariant === 'robot' ? member.name : member.name;

  if (presentation === 'pending-inline') {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: edsPx(spacing['spacing-1']) }}>
        <EgAvatar
          name={member.avatarName}
          size="sm"
          variant={member.avatarVariant === 'robot' ? 'robot' : 'initials'}
          accessibilityLabel={displayName}
        />
        <SceneText variant="bodySmall" numberOfLines={2}>
          {displayName}
          {!member.hideEmail && member.emailMasked ? (
            <SceneText variant="bodySmallSecondary"> {member.emailMasked}</SceneText>
          ) : null}
        </SceneText>
      </View>
    );
  }

  return (
    <View
      style={{
        gap: edsPx(spacing['spacing-1']),
        paddingVertical: edsPx(spacing['spacing-2']),
        paddingHorizontal: edsPx(spacing['spacing-2']),
        borderRadius: edsPx(spacing['radius-sm']),
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: edsPx(spacing['spacing-3']),
        }}
      >
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: edsPx(spacing['spacing-1']),
            minWidth: 0,
          }}
        >
          <EgAvatar
            name={member.avatarName}
            size="sm"
            variant={member.avatarVariant === 'robot' ? 'robot' : 'initials'}
            accessibilityLabel={displayName}
          />
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: edsPx(spacing['spacing-1']) }}>
            <SceneText variant="bodySmall">{displayName}</SceneText>
            {!member.hideEmail && member.emailMasked ? (
              <SceneText variant="bodySmallSecondary">{member.emailMasked}</SceneText>
            ) : null}
            <MemberDeviceInfoIcon member={member} mode={mode} />
          </View>
        </View>
        {member.atDisplay ? (
          <SceneText variant="bodySmall" style={{ flexShrink: 0 }}>
            {member.atDisplay}
          </SceneText>
        ) : null}
      </View>
      {member.remark ? (
        <SceneText
          variant="bodySmall"
          style={{
            alignSelf: 'flex-start',
            maxWidth: '100%',
            paddingHorizontal: edsPx(spacing['spacing-1-5']),
            paddingVertical: edsPx(spacing['spacing-1']),
            borderRadius: edsPx(spacing['radius-xs']),
            backgroundColor: String(colors['material-card-moderate']),
          }}
        >
          {member.remark}
        </SceneText>
      ) : null}
    </View>
  );
}

type HomeTodoApprovalProgressTimelineProps = {
  steps: DetailApprovalProgressStep[];
};

export function HomeTodoApprovalProgressTimeline({
  steps,
}: HomeTodoApprovalProgressTimelineProps) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const colors = useThemeColors();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          alignSelf: 'stretch',
          paddingHorizontal: edsPx(spacing['spacing-3']),
        },
        stepRow: {
          flexDirection: 'row',
          alignItems: 'stretch',
          gap: edsPx(spacing['spacing-3']),
        },
        markerColumn: {
          width: edsPx(spacing['symbol-md']),
          alignItems: 'center',
        },
        markerLine: {
          flex: 1,
          width: edsPx(spacing['stroke-xl']),
          minHeight: edsPx(spacing['spacing-8']),
          marginTop: edsPx(spacing['spacing-2']),
          marginBottom: edsPx(spacing['spacing-1']),
          backgroundColor: String(colors['stroke-outline-subtle']),
        },
        stepContent: {
          flex: 1,
          minWidth: 0,
          paddingBottom: edsPx(spacing['spacing-4']),
          gap: edsPx(spacing['spacing-2']),
        },
        titleRow: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: edsPx(spacing['spacing-1']),
        },
        pendingInlineRow: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: edsPx(spacing['spacing-2']),
          paddingVertical: edsPx(spacing['spacing-2']),
          paddingHorizontal: edsPx(spacing['spacing-2']),
        },
      }),
    [colors, spacing],
  );

  if (steps.length === 0) {
    return null;
  }

  return (
    <View style={styles.root}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const title = progressTitleLabel(step.title, t);
        const subtitle = step.subtitle
          ? step.subtitleWrapParens
            ? `(${step.subtitle})`
            : step.subtitle
          : null;

        return (
          <View key={step.key} style={styles.stepRow}>
            <View style={styles.markerColumn}>
              <ProgressMarker step={step} mode={mode} />
              {isLast ? null : <View style={styles.markerLine} />}
            </View>
            <View style={[styles.stepContent, isLast ? { paddingBottom: 0 } : null]}>
              <View style={styles.titleRow}>
                <SceneText variant="bodyMedium">{title}</SceneText>
                {subtitle ? (
                  <SceneText variant="bodyMedium" style={{ color: String(colors['text-base-secondary']) }}>
                    {subtitle}
                  </SceneText>
                ) : null}
              </View>
              {step.memberPresentation === 'pending-inline' ? (
                <View style={styles.pendingInlineRow}>
                  {step.members.map((member, memberIndex) => (
                    <Fragment key={`${step.key}-pending-${memberIndex}`}>
                      {memberIndex > 0 ? (
                        <SceneText variant="bodySmallSecondary">/</SceneText>
                      ) : null}
                      <MemberRow
                        member={member}
                        listKey={`${step.key}-${memberIndex}`}
                        mode={mode}
                        presentation="pending-inline"
                      />
                    </Fragment>
                  ))}
                </View>
              ) : (
                step.members.map((member, memberIndex) => (
                  <MemberRow
                    key={`${step.key}-member-${memberIndex}`}
                    member={member}
                    listKey={`${step.key}-${memberIndex}`}
                    mode={mode}
                    presentation={step.memberPresentation}
                  />
                ))
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

type HomeTodoApprovalProgressSectionProps = {
  steps: DetailApprovalProgressStep[];
};

/** 审批进度 · 标题 + 分隔 + 时间线（对齐 Desktop `DetailApprovalProgressAppend`）。 */
export function HomeTodoApprovalProgressSection({
  steps,
}: HomeTodoApprovalProgressSectionProps) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();

  if (steps.length === 0) {
    return null;
  }

  return (
    <View style={{ alignSelf: 'stretch', marginTop: edsPx(spacing['spacing-4']) }}>
      <EgDivider variant="page" mode={mode} />
      <View style={{ marginTop: edsPx(spacing['spacing-4']) }}>
        <SceneText variant="bodyMediumStrong" style={{ marginBottom: edsPx(spacing['spacing-3']) }}>
          {t('home.todoSheetApprovalProgress')}
        </SceneText>
        <HomeTodoApprovalProgressTimeline steps={steps} />
      </View>
    </View>
  );
}