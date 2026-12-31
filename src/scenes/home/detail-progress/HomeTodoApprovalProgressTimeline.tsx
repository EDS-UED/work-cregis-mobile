import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgMotionProcessing } from '@/eds/animations';
import { EgAvatar } from '@/eds/button-glass';
import { EgDivider } from '@/eds/home-ui';
import { EgSymbol } from '@/eds/home-ui';
import mobileTheme from '@/eds/tokens';
import { useThemeColors } from '@/hooks/useEffectiveTheme';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { useEdsTypography } from '@/hooks/useEdsTypography';
import type { ApprovalProgressMember } from '@/scenes/home/detail-progress/approvalProgressMember.types';
import { approvalProgressMemberCaption } from '@/scenes/home/detail-progress/approvalProgressMemberDisplay';
import { formatProgressAtDisplay } from '@/scenes/home/detail-progress/detailApprovalProgressDisplay';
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

type StepContentVerticalOffset = {
  paddingTop: number;
  marginTop: number;
};

/** 副文案区是否多行（或签多行 / 多成员 / 单成员含备注）。 */
function stepSecondaryTextIsMultiline(step: DetailApprovalProgressStep): boolean {
  if (step.members.length === 0) return false;
  if (step.memberPresentation === 'pending-inline' && step.members.length > 1) {
    return true;
  }
  if (step.members.length > 1) return true;
  return Boolean(step.members[0]?.remark);
}

function titleToSecondaryTextGap(
  step: DetailApprovalProgressStep,
  spacing: ReturnType<typeof useEdsTheme>['spacing'],
): number {
  if (step.members.length === 0) return 0;
  const token = stepSecondaryTextIsMultiline(step) ? 'spacing-1' : 'spacing-05';
  return edsPx(spacing[token]);
}

/** 右侧文案区顶偏移 · 与左侧 `avatar-xl` 垂直居中对齐；RN 忽略负 `paddingTop`，贴顶时用负 `marginTop`。 */
function resolveStepContentVerticalOffset(
  step: DetailApprovalProgressStep,
  avatarPx: number,
  spacing: ReturnType<typeof useEdsTheme>['spacing'],
): StepContentVerticalOffset {
  const titleLh = edsPx(mobileTheme.typography.base['line-height-body-medium']);
  const detailLh = edsPx(mobileTheme.typography.base['line-height-detail']);
  const bodySmallLh = edsPx(mobileTheme.typography.base['line-height-body-small']);

  let contentHeight = titleLh;
  if (step.members.length > 0) {
    contentHeight += titleToSecondaryTextGap(step, spacing);
    const inlineOrSign =
      step.memberPresentation === 'pending-inline' && step.members.length > 1;
    if (inlineOrSign) {
      contentHeight +=
        detailLh * step.members.length +
        edsPx(spacing['spacing-1-5']) * Math.max(0, step.members.length - 1);
    } else {
      step.members.forEach((member, index) => {
        if (index > 0) {
          contentHeight += edsPx(spacing['spacing-1-5']);
        }
        contentHeight += detailLh;
        if (member.remark) {
          contentHeight +=
            edsPx(spacing['spacing-1-5']) +
            bodySmallLh +
            edsPx(spacing['spacing-2']) * 2;
        }
      });
    }
  }

  const centered = Math.max(0, Math.round((avatarPx - contentHeight) / 2));
  if (centered === 0) {
    return { paddingTop: 0, marginTop: -edsPx(2) };
  }
  return { paddingTop: centered, marginTop: 0 };
}

function ApprovalProgressMemberLines({
  step,
  spacing,
  colors,
}: {
  step: DetailApprovalProgressStep;
  spacing: ReturnType<typeof useEdsTheme>['spacing'];
  colors: ReturnType<typeof useThemeColors>;
}) {
  const text = useEdsTypography();
  const memberDetailStyle = [
    text.detail,
    { color: String(colors['text-base-secondary']) },
  ] as const;
  const slashColor = String(colors['text-base-quaternary']);
  const inlineOrSign =
    step.memberPresentation === 'pending-inline' && step.members.length > 1;

  if (inlineOrSign) {
    const lastIndex = step.members.length - 1;
    return (
      <>
        {step.members.map((member, memberIndex) => (
          <Text
            key={`${step.key}-or-${memberIndex}`}
            style={[memberDetailStyle, { alignSelf: 'stretch' }]}
          >
            {approvalProgressMemberCaption(member)}
            {memberIndex < lastIndex ? (
              <Text style={{ color: slashColor }}> /</Text>
            ) : null}
          </Text>
        ))}
      </>
    );
  }

  return (
    <>
      {step.members.map((member, memberIndex) => (
        <View
          key={`${step.key}-member-${memberIndex}`}
          style={{
            alignSelf: 'stretch',
            gap: member.remark ? edsPx(spacing['spacing-1-5']) : 0,
          }}
        >
          <SceneText
            variant="detail"
            style={{
              color: String(colors['text-base-secondary']),
              alignSelf: 'stretch',
            }}
          >
            {approvalProgressMemberCaption(member)}
          </SceneText>
          {member.remark ? (
            <View
              style={{
                alignSelf: 'flex-start',
                maxWidth: '100%',
                paddingVertical: edsPx(spacing['spacing-2']),
                paddingHorizontal: edsPx(spacing['spacing-3']),
                borderTopLeftRadius: 0,
                borderTopRightRadius: edsPx(spacing['radius-xs']),
                borderBottomLeftRadius: edsPx(spacing['radius-xs']),
                borderBottomRightRadius: edsPx(spacing['radius-xs']),
                backgroundColor: String(colors['material-card-moderate']),
              }}
            >
              <SceneText variant="bodySmall">{member.remark}</SceneText>
            </View>
          ) : null}
        </View>
      ))}
    </>
  );
}

function ProgressStatusBadge({
  step,
  mode,
  badgePx,
  iconPx,
}: {
  step: DetailApprovalProgressStep;
  mode: ReturnType<typeof useEdsTheme>['mode'];
  badgePx: number;
  iconPx: number;
}) {
  const colors = useThemeColors();
  const { spacing } = useEdsTheme();
  const visual = resolveDetailApprovalProgressMarkerVisual(step);

  const backgroundColor = (() => {
    if (visual === 'completed') return String(colors['status-success']);
    if (visual === 'processing') return String(colors['status-warning']);
    if (visual === 'rejected') return String(colors['status-danger']);
    if (visual === 'withdrawn') return String(colors['material-base-tertiary']);
    return String(colors['box-flotation']);
  })();

  const borderWidth =
    visual === 'default' ? edsPx(spacing['stroke-xl']) : edsPx(2);
  const borderColor =
    visual === 'default'
      ? String(colors['stroke-base-tertiary'])
      : String(colors['box-flotation']);

  return (
    <View
      style={{
        width: badgePx,
        height: badgePx,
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
          size="xs"
          displayPx={iconPx}
          strokeColorToken="stroke-same-white"
          accessibilityLabel=""
        />
      ) : visual === 'rejected' ? (
        <EgSymbol
          name="eds-close-mini"
          mode={mode}
          size="xs"
          displayPx={iconPx}
          strokeColorToken="stroke-same-white"
          accessibilityLabel=""
        />
      ) : null}
    </View>
  );
}

function pendingPlaceholderIcon(step: DetailApprovalProgressStep): string {
  return step.key === 'signature' ? 'eds-signature-pen-fill' : 'eds-stamp-fill';
}

/** 进行中表盘 · 由占位圆背景裁切，动画 12px。 */
const PROCESSING_MOTION_PX = 8;

/** 仅已结束节点展示时间；进行中 / 未到达不展示。 */
function shouldShowStepAtDisplay(step: DetailApprovalProgressStep): boolean {
  const visual = resolveDetailApprovalProgressMarkerVisual(step);
  if (visual === 'processing' || visual === 'default') {
    return false;
  }
  return Boolean(step.atDisplay);
}

function StepLead({
  step,
  mode,
  avatarPx,
  badgePx,
  badgeIconPx,
  placeholderIconPx,
}: {
  step: DetailApprovalProgressStep;
  mode: ReturnType<typeof useEdsTheme>['mode'];
  avatarPx: number;
  badgePx: number;
  badgeIconPx: number;
  placeholderIconPx: number;
}) {
  const colors = useThemeColors();
  const { spacing } = useEdsTheme();
  const visual = resolveDetailApprovalProgressMarkerVisual(step);
  const showPlaceholder = visual === 'processing' || visual === 'default' || !step.completed;
  const soleMember =
    !showPlaceholder && step.members.length === 1 ? step.members[0] : null;
  return (
    <View style={{ width: avatarPx, height: avatarPx }}>
      {soleMember ? (
        <EgAvatar
          name={soleMember.avatarName}
          size="xl"
          variant="initials"
          colorIndex={soleMember.colorIndex}
          accessibilityLabel={soleMember.name}
        />
      ) : showPlaceholder ? (
        <View
          style={{
            width: avatarPx,
            height: avatarPx,
            borderRadius: edsPx(spacing['radius-full']),
            backgroundColor: String(
              colors[
                visual === 'processing' ? 'status-warning-mild' : 'material-brand-weaken'
              ],
            ),
            overflow: visual === 'processing' ? 'hidden' : undefined,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {visual === 'processing' ? (
            <EgMotionProcessing
              active
              size={edsPx(PROCESSING_MOTION_PX)}
              color={String(colors['status-warning'])}
              style={{ overflow: 'visible' }}
            />
          ) : (
            <EgSymbol
              name={pendingPlaceholderIcon(step)}
              mode={mode}
              displayPx={placeholderIconPx}
              fillTone="decor"
              accessibilityLabel=""
            />
          )}
        </View>
      ) : (
        <View style={{ width: avatarPx, height: avatarPx }} />
      )}
      {visual !== 'default' && visual !== 'processing' ? (
        <View
          style={{
            position: 'absolute',
            right: -edsPx(4),
            bottom: -edsPx(2),
          }}
        >
          <ProgressStatusBadge
            step={step}
            mode={mode}
            badgePx={badgePx}
            iconPx={badgeIconPx}
          />
        </View>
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

  const avatarPx = edsPx(spacing['avatar-xl']);
  /** 设计 18px；勿用 `scale-18`（语义 18×scaleBase = 72px）。 */
  const badgePx = edsPx(18);
  /** 角标内勾/叉 · `symbol-xs`（12px）；占位圆内印章等为 `symbol-sm`。 */
  const badgeIconPx = edsPx(spacing['symbol-xs']);
  const placeholderIconPx = edsPx(spacing['symbol-sm']);
  const lineWidth = edsPx(mobileTheme.scale['scale-3']);
  const lineColor = String(colors['stroke-divider-shallow']);
  const lineGap = edsPx(spacing['spacing-2']);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          alignSelf: 'stretch',
        },
        stepRow: {
          flexDirection: 'row',
          alignItems: 'stretch',
          gap: edsPx(spacing['spacing-3']),
        },
        markerColumn: {
          width: avatarPx,
          alignItems: 'center',
          alignSelf: 'stretch',
        },
        markerLine: {
          flexGrow: 1,
          flexShrink: 0,
          width: lineWidth,
          minHeight: lineGap,
          marginTop: lineGap,
          marginBottom: lineGap,
          backgroundColor: lineColor,
        },
        stepContent: {
          flex: 1,
          minWidth: 0,
          paddingBottom: edsPx(spacing['spacing-7']),
        },
        titleRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: edsPx(spacing['spacing-2']),
        },
        memberBlock: {
          alignSelf: 'stretch',
          /** 多行副文案行距 · 6px（`spacing-1-5`） */
          gap: edsPx(spacing['spacing-1-5']),
        },
      }),
    [avatarPx, lineColor, lineGap, lineWidth, spacing],
  );

  if (steps.length === 0) {
    return null;
  }

  return (
    <View style={styles.root}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const title = progressTitleLabel(step.title, t);

        const contentOffset = resolveStepContentVerticalOffset(step, avatarPx, spacing);

        return (
          <View key={step.key} style={styles.stepRow}>
            <View style={styles.markerColumn}>
              <StepLead
                step={step}
                mode={mode}
                avatarPx={avatarPx}
                badgePx={badgePx}
                badgeIconPx={badgeIconPx}
                placeholderIconPx={placeholderIconPx}
              />
              {isLast ? null : <View style={styles.markerLine} pointerEvents="none" />}
            </View>
            <View
              style={[
                styles.stepContent,
                {
                  paddingTop: contentOffset.paddingTop,
                  marginTop: contentOffset.marginTop,
                },
                step.members.length > 0
                  ? { gap: titleToSecondaryTextGap(step, spacing) }
                  : null,
                isLast ? { paddingBottom: 0 } : null,
              ]}
            >
              <View style={styles.titleRow}>
                <SceneText variant="bodyMediumStrong" numberOfLines={1} style={{ flex: 1 }}>
                  {title}
                </SceneText>
                {shouldShowStepAtDisplay(step) ? (
                  <SceneText variant="bodySmallSecondary" style={{ flexShrink: 0 }}>
                    {formatProgressAtDisplay(step.atDisplay)}
                  </SceneText>
                ) : null}
              </View>
              {step.members.length > 0 ? (
                <View style={styles.memberBlock}>
                  <ApprovalProgressMemberLines
                    step={step}
                    spacing={spacing}
                    colors={colors}
                  />
                </View>
              ) : null}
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

/** 审批进度 · 标题 + 分隔 + 时间线。 */
export function HomeTodoApprovalProgressSection({
  steps,
}: HomeTodoApprovalProgressSectionProps) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();

  if (steps.length === 0) {
    return null;
  }

  return (
    <View style={{ alignSelf: 'stretch', marginTop: edsPx(spacing['spacing-5']) }}>
      <EgDivider variant="page" mode={mode} />
      <View style={{ marginTop: edsPx(spacing['spacing-7']) }}>
        <SceneText variant="title" style={{ marginBottom: edsPx(spacing['spacing-6']) }}>
          {t('home.todoSheetApprovalProgress')}
        </SceneText>
        <HomeTodoApprovalProgressTimeline steps={steps} />
      </View>
    </View>
  );
}
