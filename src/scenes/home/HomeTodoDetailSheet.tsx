import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Keyboard, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { EgAvatar } from '@/eds/button-glass';
import { EgDivider, EgSymbol } from '@/eds/home-ui';
import {
  EgEdsAnimaDeformSwap,
  EgSheets,
  useEgSheets,
  useEgSheetsExpandContentActive,
  type EgSheetsActionsBlankCompensation,
  type EgSheetsDetent,
} from '@/eds/sheets';
import { egNavBarScrollContentReserve } from '@/eds/nav-bar';
import { EgDecorButton, EgOptionButton } from '@/eds/scene-buttons';
import { EgLink } from '@/eds/link-button';
import { EgTag } from '@/eds/tag';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { EgDataList, EgDataListRow } from '@/eds/data-list';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import { SceneText } from '@/scenes/shared/SceneText';
import type { HomeTodoItem } from '@/store';
import { edsCryptoSymbolForCurrency } from '@/utils/edsCryptoSymbol';
import { edsPx } from '@/utils/edsTheme';
import { formatMobileDateTime } from '@/utils/formatMobileDateTime';
import { formatDisplayCryptoAmount } from '@/utils/formatTrimmedAmount';
import { approvalProgressMemberHidesEmail } from '@/scenes/home/detail-progress/approvalProgressMemberDisplay';
import { alignApprovalProgressMember } from '@/scenes/home/detail-progress/approvalProgressTeamMember';
import { maskEmail } from '@/utils/maskEmail';

import { HomeTodoSheetScrollNavTitle } from '@/scenes/home/HomeTodoSheetScrollNavTitle';
import { HomeTodoApprovalProgressSection } from '@/scenes/home/detail-progress/HomeTodoApprovalProgressTimeline';
import { resolveHomeTodoDetailProgressSteps } from '@/scenes/home/detail-progress/resolveHomeTodoDetailProgressSteps';
import type { HomeTodoApprovalAction } from '@/scenes/home/homeTodoApproval';
import { TodoDetailAddressValue } from '@/scenes/home/TodoDetailAddressValue';
import { resolveHomeTodoReceiverAnomaly } from '@/scenes/home/homeTodoReceiverAnomaly';
import { HomeTodoMinerFeeFeedback } from '@/scenes/home/miner-fee/HomeTodoMinerFeeParts';
import { useHomeStore } from '@/store';

export type HomeTodoApprovalVerifyRequest = {
  action: HomeTodoApprovalAction;
  item: HomeTodoItem;
};

export type HomeTodoSignAction = 'sign' | 'reject';

export type HomeTodoSignRequest = {
  action: HomeTodoSignAction;
  item: HomeTodoItem;
};

type HomeTodoDetailSheetProps = {
  visible: boolean;
  item: HomeTodoItem | null;
  onDismiss: () => void;
  /** 详情内容已在浮层内完成布局。 */
  onContentLayout?: () => void;
  onNavigateToApprovalVerify?: (request: HomeTodoApprovalVerifyRequest) => void;
  onSignAction?: (request: HomeTodoSignRequest) => void;
  onCallbackPush?: (item: HomeTodoItem) => void;
  onCallbackIgnore?: (item: HomeTodoItem) => void;
};

function truncateAddress(address: string): string {
  const trimmed = address.trim();
  if (trimmed.length <= 16) return trimmed;
  return `${trimmed.slice(0, 6)}...${trimmed.slice(-6)}`;
}

function DetailFieldRow({
  label,
  children,
  onPress,
}: {
  label: string;
  children: ReactNode;
  onPress?: () => void;
}) {
  const { mode, spacing } = useEdsTheme();
  const layout = getDataListRowLayout(spacing);
  const rowGap = edsPx(spacing['spacing-3']);

  return (
    <EgDataListRow
      mode={mode}
      layout={layout}
      axis="row"
      gap={rowGap}
      accessibilityLabel={label}
      onPress={onPress}
      interactive={onPress != null}
    >
      <SceneText variant="bodyMediumStrong" style={{ flexShrink: 0 }}>
        {label}
      </SceneText>
      <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-end' }}>{children}</View>
    </EgDataListRow>
  );
}

/** Sheet 底栏单格 · 等分父级 row。 */
const TODO_SHEET_DUAL_ACTION_CELL_STYLE = {
  flex: 1,
  minWidth: 0,
} as const;

/** 格内按钮通栏（压住 EgButtonBase `alignSelf: 'flex-start'`）。 */
const TODO_SHEET_DUAL_ACTION_BUTTON_STYLE = {
  alignSelf: 'stretch',
  width: '100%',
} as const;

type TodoSheetApprovalActionsProps = {
  mode: ReturnType<typeof useEdsTheme>['mode'];
  spacing: ReturnType<typeof useEdsTheme>['spacing'];
  onApprove: () => void;
  onReject: () => void;
};

/** 双操作 · `EgSheets` `actions` 插槽（间距对齐 `db3d268` · 仅 row `gap`）。 */
function TodoSheetDualActions({
  mode,
  spacing,
  leftLabel,
  rightLabel,
  onLeft,
  onRight,
  leftTestID,
  rightTestID,
}: {
  mode: ReturnType<typeof useEdsTheme>['mode'];
  spacing: ReturnType<typeof useEdsTheme>['spacing'];
  leftLabel: string;
  rightLabel: string;
  onLeft: () => void;
  onRight: () => void;
  leftTestID: string;
  rightTestID: string;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'stretch',
        width: '100%',
        gap: edsPx(spacing['spacing-2']),
      }}
    >
      <View style={TODO_SHEET_DUAL_ACTION_CELL_STYLE}>
        <EgOptionButton
          label={leftLabel}
          mode={mode}
          size="lg"
          figmaType="primary"
          labelStyle="danger"
          onPress={onLeft}
          style={TODO_SHEET_DUAL_ACTION_BUTTON_STYLE}
          testID={leftTestID}
        />
      </View>
      <View style={TODO_SHEET_DUAL_ACTION_CELL_STYLE}>
        <EgDecorButton
          label={rightLabel}
          mode={mode}
          size="lg"
          figmaType="primary"
          onPress={onRight}
          style={TODO_SHEET_DUAL_ACTION_BUTTON_STYLE}
          testID={rightTestID}
        />
      </View>
    </View>
  );
}

function TodoSheetApprovalActions({
  mode,
  spacing,
  onApprove,
  onReject,
}: TodoSheetApprovalActionsProps) {
  const { t } = useTranslation();
  return (
    <TodoSheetDualActions
      mode={mode}
      spacing={spacing}
      leftLabel={t('home.todoSheetReject')}
      rightLabel={t('home.todoSheetApprove')}
      onLeft={onReject}
      onRight={onApprove}
      leftTestID="home-todo-sheet-reject"
      rightTestID="home-todo-sheet-approve"
    />
  );
}

type TodoSheetDetailBodyProps = {
  item: HomeTodoItem;
  sheetContentMarginTop: number;
  onHeroScrollCollapseY: (scrollY: number) => void;
};

/**
 * 待办详情 · Hero 固定；展开对齐 Showcase：
 * `EgEdsAnimaDeformSwap` + `useEgSheetsExpandContentActive` + `flowMeasure="active"`，
 * adaptive 按摘要测高，large 才能从悬浮收到贴边。
 */
function TodoSheetDetailBody({
  item,
  sheetContentMarginTop,
  onHeroScrollCollapseY,
}: TodoSheetDetailBodyProps) {
  const { t } = useTranslation();
  const { mode, spacing, colors } = useEdsTheme();
  const deformActive = useEgSheetsExpandContentActive();
  const { expand } = useEgSheets();

  const { detail } = item;
  const cryptoSymbol = edsCryptoSymbolForCurrency(item.currency);
  const iconPx = edsPx(spacing['avatar-3xl']);
  const businessLabel =
    detail.businessType === 'paymentRequest'
      ? t('home.todoSheetBusinessPaymentRequest')
      : t('home.todoSheetBusinessWithdrawal');
  const remarkText = detail.remark?.trim() ? detail.remark : t('home.todoSheetRemarkEmpty');
  const memoText = detail.memo?.trim() ? detail.memo : t('home.todoSheetMemoEmpty');
  const quotaAlert = item.quotaAlert ?? 'none';
  const quotaAlertText =
    quotaAlert === 'over'
      ? t('home.todoQuotaOver')
      : quotaAlert === 'near'
        ? t('home.todoQuotaNear')
        : null;
  const recipientLabel =
    item.category === 'sign' ? t('home.todoSheetReceiverParty') : t('home.todoSheetTo');
  const summaryTimeLabel =
    item.category === 'sign' ? t('home.todoSheetInitiatedAt') : t('home.todoSheetTime');
  const progressSteps = useMemo(() => resolveHomeTodoDetailProgressSteps(item), [item]);
  const initiatorProfile = useMemo(() => {
    const email = detail.initiatorEmail.trim();
    const hideEmail = email.length === 0;
    return alignApprovalProgressMember(
      {
        name: detail.initiatorName,
        emailMasked: hideEmail ? '' : maskEmail(email),
        avatarName: detail.initiatorName,
        colorIndex: detail.initiatorColorIndex,
        hideEmail,
      },
      hideEmail ? { name: detail.initiatorName } : { email, name: detail.initiatorName },
    );
  }, [detail.initiatorColorIndex, detail.initiatorEmail, detail.initiatorName]);

  const onHeroLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { y, height } = event.nativeEvent.layout;
      onHeroScrollCollapseY(Math.max(0, Math.round(y + height)));
    },
    [onHeroScrollCollapseY],
  );

  const styles = StyleSheet.create({
    root: {
      alignSelf: 'stretch',
      marginTop: sheetContentMarginTop,
    },
    hero: {
      alignItems: 'center',
      alignSelf: 'stretch',
    },
    iconBelow: {
      marginBottom: edsPx(spacing['spacing-4']),
    },
    payAmount: {
      marginTop: edsPx(spacing['spacing-1']),
      textAlign: 'center',
    },
    dividerWrap: {
      marginTop: edsPx(spacing['spacing-7']),
      marginBottom: edsPx(spacing['spacing-4']),
      alignSelf: 'stretch',
    },
    initiatorValue: {
      alignItems: 'flex-end',
      gap: edsPx(spacing['spacing-0']),
      maxWidth: '100%',
    },
    initiatorTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: edsPx(spacing['spacing-1']),
      maxWidth: '100%',
    },
    /** 字段 → 展开 · `viewDetails.marginTop` = spacing-5；展开 → action · spacing-16（adaptive 总高用 `actionsBlankCompensation` 对齐 DS）。 */
    expandWrap: {
      marginTop: edsPx(spacing['spacing-5']),
      marginBottom: edsPx(spacing['spacing-16']),
      alignItems: 'center',
      alignSelf: 'stretch',
    },
    expandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: edsPx(spacing['spacing-05']),
    },
  });

  const initiatorRow = (
    <DetailFieldRow label={t('home.todoSheetInitiator')}>
      <View style={styles.initiatorValue}>
        <View style={styles.initiatorTop}>
          <EgAvatar
            name={initiatorProfile.avatarName}
            size="xs"
            colorIndex={initiatorProfile.colorIndex}
            accessibilityLabel={initiatorProfile.name}
          />
          <SceneText variant="bodyMedium" numberOfLines={1}>
            {initiatorProfile.name}
          </SceneText>
        </View>
        {approvalProgressMemberHidesEmail(initiatorProfile) ? null : (
          <SceneText variant="bodySmallSecondary" numberOfLines={1}>
            {initiatorProfile.emailMasked}
          </SceneText>
        )}
      </View>
    </DetailFieldRow>
  );

  const receiverAnomaly = resolveHomeTodoReceiverAnomaly(item);
  const receiverAnomalyTag = receiverAnomaly ? (
    <View style={{ marginTop: edsPx(spacing['spacing-1']) }}>
      {receiverAnomaly.tone === 'danger' ? (
        <EgTag
          family="status"
          status="danger"
          variant="subtle"
          size="sm"
          mode={mode}
          label={t(receiverAnomaly.tagKey)}
          accessibilityLabel={t(receiverAnomaly.tagKey)}
        />
      ) : (
        <EgTag
          family="system"
          variant="subtle"
          size="sm"
          mode={mode}
          label={t(receiverAnomaly.tagKey)}
          accessibilityLabel={t(receiverAnomaly.tagKey)}
        />
      )}
    </View>
  ) : null;
  const rowLayout = getDataListRowLayout(spacing);
  const receiverAnomalyFeedback = receiverAnomaly ? (
    <View
      style={{
        paddingHorizontal: rowLayout.marginH + rowLayout.padH,
        paddingBottom: edsPx(spacing['spacing-2']),
      }}
      testID="home-todo-receiver-anomaly"
    >
      <HomeTodoMinerFeeFeedback
        tone={receiverAnomaly.tone}
        text={t(receiverAnomaly.feedbackKey, receiverAnomaly.params)}
      />
    </View>
  ) : null;

  const summaryFieldsWithInitiator = (
    <EgDataList rowGap={edsPx(spacing['spacing-0'])}>
      {initiatorRow}
      <DetailFieldRow label={recipientLabel}>
        <SceneText variant="body" numberOfLines={1} style={{ textAlign: 'right' }}>
          {truncateAddress(detail.recipientAddress)}
        </SceneText>
        {receiverAnomalyTag}
      </DetailFieldRow>
      {receiverAnomalyFeedback}
      <DetailFieldRow label={summaryTimeLabel}>
        <SceneText variant="body" style={{ textAlign: 'right' }}>
          {formatMobileDateTime(detail.occurredAt)}
        </SceneText>
      </DetailFieldRow>
      <DetailFieldRow label={t('home.todoSheetRemark')}>
        <SceneText variant="body" style={{ textAlign: 'right' }}>
          {remarkText}
        </SceneText>
      </DetailFieldRow>
    </EgDataList>
  );

  const fullFieldsWithInitiator = (
    <View style={{ alignSelf: 'stretch' }} testID="home-todo-sheet-full">
      <EgDataList rowGap={edsPx(spacing['spacing-0'])}>
        {initiatorRow}
        <DetailFieldRow label={t('home.todoSheetSender')}>
          <TodoDetailAddressValue address={detail.senderAddress} />
        </DetailFieldRow>
        <DetailFieldRow label={t('home.todoSheetReceiverParty')}>
          <TodoDetailAddressValue address={detail.recipientAddress} />
          {receiverAnomalyTag}
        </DetailFieldRow>
        {receiverAnomalyFeedback}
        <DetailFieldRow label={t('home.todoSheetPayoutWallet')}>
          <SceneText variant="body" numberOfLines={2} ellipsizeMode="tail" style={{ textAlign: 'right' }}>
            {detail.payoutWalletName}
          </SceneText>
        </DetailFieldRow>
        <DetailFieldRow label={t('home.todoSheetTime')}>
          <SceneText variant="body" style={{ textAlign: 'right' }}>
            {formatMobileDateTime(detail.occurredAt)}
          </SceneText>
        </DetailFieldRow>
        <DetailFieldRow label={t('home.todoSheetMemo')}>
          <SceneText variant="body" style={{ textAlign: 'right' }}>
            {memoText}
          </SceneText>
        </DetailFieldRow>
        <DetailFieldRow label={t('home.todoSheetRemark')}>
          <SceneText variant="body" style={{ textAlign: 'right' }}>
            {remarkText}
          </SceneText>
        </DetailFieldRow>
      </EgDataList>
      {item.category === 'errorCallback' ? null : (
        <HomeTodoApprovalProgressSection steps={progressSteps} />
      )}
    </View>
  );

  return (
    <View style={styles.root}>
      {quotaAlertText ? (
        <SceneText
          variant="bodySmall"
          style={{
            color: String(colors[quotaAlert === 'over' ? 'status-danger' : 'status-warning']),
            textAlign: 'center',
            marginBottom: edsPx(spacing['spacing-3']),
          }}
        >
          {quotaAlertText}
        </SceneText>
      ) : null}
      <View style={styles.hero} onLayout={onHeroLayout}>
        <View style={styles.iconBelow}>
          {cryptoSymbol ? (
            <EgSymbol
              name={cryptoSymbol}
              mode={mode}
              displayPx={iconPx}
              accessibilityLabel={item.currency}
            />
          ) : (
            <View
              style={{
                width: iconPx,
                height: iconPx,
                borderRadius: edsPx(spacing['radius-full']),
                backgroundColor: String(colors['material-card-deep']),
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <SceneText variant="bodySemibold">{item.currency.slice(0, 1)}</SceneText>
            </View>
          )}
        </View>
        <SceneText variant="headline" style={{ textAlign: 'center' }}>
          {`${formatDisplayCryptoAmount(item.amount)} ${item.currency}`}
        </SceneText>
        <SceneText variant="secondary" style={styles.payAmount}>
          {businessLabel}
        </SceneText>
      </View>

      <View style={styles.dividerWrap}>
        <EgDivider variant="module" mode={mode} />
      </View>

      <EgEdsAnimaDeformSwap
        active={deformActive}
        from={
          <>
            {summaryFieldsWithInitiator}
            <View style={styles.expandWrap} testID="home-todo-sheet-expand">
              <View style={styles.expandRow}>
                <EgLink
                  mode={mode}
                  size="md"
                  tone="brand"
                  label={t('home.todoSheetExpand')}
                  onPress={expand}
                  accessibilityLabel={t('home.todoSheetExpand')}
                />
                <EgSymbol
                  name="eds-arrow-go-bottom"
                  mode={mode}
                  size="sm"
                  strokeColorToken="stroke-color-brand"
                  style={{ opacity: 0.4 }}
                  accessibilityLabel=""
                />
              </View>
            </View>
          </>
        }
        to={fullFieldsWithInitiator}
        flowMeasure="active"
      />
    </View>
  );
}

/** 首页待办 Sheet · deform 展开 + 通过/驳回走全局验证浮层（不关 Sheet）。 */
export function HomeTodoDetailSheet({
  visible,
  item,
  onDismiss,
  onContentLayout,
  onNavigateToApprovalVerify = () => {},
  onSignAction = () => {},
  onCallbackPush = () => {},
  onCallbackIgnore = () => {},
}: HomeTodoDetailSheetProps) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const callbackOperable = useHomeStore((state) => state.todoCallbackOperable);
  const [sheetDetent, setSheetDetent] = useState<EgSheetsDetent>('adaptive');
  const [sheetPresented, setSheetPresented] = useState(visible);
  const lastItemRef = useRef(item);
  if (item) {
    lastItemRef.current = item;
  }
  const shownItem = item ?? lastItemRef.current;

  /** 与 Showcase `show()` 相同：再次呈现前回到 adaptive，避免沿用上次 large。 */
  if (visible !== sheetPresented) {
    setSheetPresented(visible);
    if (visible) {
      setSheetDetent('adaptive');
    }
  }

  const handleDismiss = useCallback(() => {
    Keyboard.dismiss();
    onDismiss();
  }, [onDismiss]);

  const openApprovalVerify = useCallback(
    (action: HomeTodoApprovalAction) => {
      if (!shownItem) {
        return;
      }
      Keyboard.dismiss();
      onNavigateToApprovalVerify({ action: action, item: shownItem });
    },
    [shownItem, onNavigateToApprovalVerify],
  );

  const openApproveVerify = useCallback(() => {
    openApprovalVerify('approve');
  }, [openApprovalVerify]);

  const openRejectVerify = useCallback(() => {
    openApprovalVerify('reject');
  }, [openApprovalVerify]);

  /** EgSheets `contentTopInset` 已含顶栏；正文顶距对齐 `db3d268` → `spacing-9`。 */
  const sheetContentMarginTop = useMemo(() => {
    const sheetsChrome = egNavBarScrollContentReserve(
      0,
      edsPx(spacing['spacing-4']),
      edsPx(spacing['spacing-2']),
    );
    return edsPx(spacing['spacing-9']) - sheetsChrome;
  }, [spacing]);

  const detailActions = useMemo(() => {
    if (!shownItem) {
      return null;
    }
    if (shownItem.category === 'sign') {
      return (
        <TodoSheetDualActions
          mode={mode}
          spacing={spacing}
          leftLabel={t('home.todoSheetReject')}
          rightLabel={t('home.todoSheetSign')}
          onLeft={() => onSignAction({ action: 'reject', item: shownItem })}
          onRight={() => onSignAction({ action: 'sign', item: shownItem })}
          leftTestID="home-todo-sheet-reject"
          rightTestID="home-todo-sheet-sign"
        />
      );
    }
    if (shownItem.category === 'errorCallback') {
      if (!callbackOperable) {
        return null;
      }
      return (
        <TodoSheetDualActions
          mode={mode}
          spacing={spacing}
          leftLabel={t('home.todoSheetIgnore')}
          rightLabel={t('home.todoSheetPush')}
          onLeft={() => onCallbackIgnore(shownItem)}
          onRight={() => onCallbackPush(shownItem)}
          leftTestID="home-todo-sheet-ignore"
          rightTestID="home-todo-sheet-push"
        />
      );
    }
    return (
      <TodoSheetApprovalActions
        mode={mode}
        spacing={spacing}
        onApprove={openApproveVerify}
        onReject={openRejectVerify}
      />
    );
  }, [
    callbackOperable,
    shownItem,
    mode,
    onCallbackIgnore,
    onCallbackPush,
    onSignAction,
    openApproveVerify,
    openRejectVerify,
    spacing,
    t,
  ]);

  const heroCollapseScrollY = useSharedValue(0);
  useEffect(() => {
    if (visible) {
      heroCollapseScrollY.value = 0;
    }
  }, [heroCollapseScrollY, visible]);
  const onHeroScrollCollapseY = useCallback(
    (scrollY: number) => {
      heroCollapseScrollY.value = scrollY;
    },
    [heroCollapseScrollY],
  );

  const sheetAmountLabel = shownItem
    ? `${formatDisplayCryptoAmount(shownItem.amount)} ${shownItem.currency}`
    : '';

  const sheetNavTitle = useMemo(() => {
    if (!shownItem) {
      return null;
    }
    const symbol = edsCryptoSymbolForCurrency(shownItem.currency);
    return (
      <HomeTodoSheetScrollNavTitle
        amountLabel={sheetAmountLabel}
        cryptoSymbol={symbol}
        currency={shownItem.currency}
        heroCollapseScrollY={heroCollapseScrollY}
      />
    );
  }, [heroCollapseScrollY, sheetAmountLabel, shownItem]);

  return (
    <EgSheets
      visible={visible && shownItem != null}
      onDismiss={handleDismiss}
      mode={mode}
      {...cregisEgSheetsScrollEdgeProps}
      title={sheetAmountLabel}
      titleContent={sheetNavTitle ?? undefined}
      titleContentCenter
      showTitle
      showRight
      dismissible
      detents={['adaptive', 'large']}
      initialDetent="adaptive"
      detent={sheetDetent}
      onDetentChange={setSheetDetent}
      actions={detailActions}
      showActions={detailActions != null}
      actionsBlankCompensation={
        detailActions != null ? ('spacing-14' as EgSheetsActionsBlankCompensation) : undefined
      }
    >
      {shownItem ? (
        <View style={{ alignSelf: 'stretch' }} onLayout={onContentLayout}>
          <TodoSheetDetailBody
            item={shownItem}
            sheetContentMarginTop={sheetContentMarginTop}
            onHeroScrollCollapseY={onHeroScrollCollapseY}
          />
        </View>
      ) : null}
    </EgSheets>
  );
}