import { useCallback, useMemo, type ReactNode } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgAvatar } from '@/eds/button-glass';
import { EgDivider, EgSymbol } from '@/eds/home-ui';
import { egNavBarScrollContentReserve } from '@/eds/nav-bar';
import {
  EgEdsAnimaDeformSwap,
  EgSheets,
  useEgSheets,
  useEgSheetsExpandContentActive,
} from '@/eds/sheets';
import { EgDecorButton, EgOptionButton } from '@/eds/scene-buttons';
import { EgLink } from '@/eds/link-button';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { EgDataList, EgDataListRow } from '@/eds/data-list';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import { SceneText } from '@/scenes/shared/SceneText';
import type { HomeTodoItem } from '@/store';
import { edsCryptoSymbolForCurrency } from '@/utils/edsCryptoSymbol';
import { edsPx, edsSceneContentInset } from '@/utils/edsTheme';
import { formatMobileDateTime } from '@/utils/formatMobileDateTime';
import { maskEmail } from '@/utils/maskEmail';

import type { HomeTodoApprovalAction } from '@/scenes/home/homeTodoApproval';

export type HomeTodoApprovalVerifyRequest = {
  action: HomeTodoApprovalAction;
  item: HomeTodoItem;
};

type HomeTodoDetailSheetProps = {
  visible: boolean;
  item: HomeTodoItem | null;
  onDismiss: () => void;
  onNavigateToApprovalVerify?: (request: HomeTodoApprovalVerifyRequest) => void;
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

/** 通过 / 驳回 · `EgSheets` `actions` 插槽（间距对齐 `db3d268` · 仅 row `gap`）。 */
function TodoSheetApprovalActions({
  mode,
  spacing,
  onApprove,
  onReject,
}: TodoSheetApprovalActionsProps) {
  const { t } = useTranslation();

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
          label={t('home.todoSheetReject')}
          mode={mode}
          size="lg"
          figmaType="primary"
          labelStyle="danger"
          onPress={onReject}
          style={TODO_SHEET_DUAL_ACTION_BUTTON_STYLE}
          testID="home-todo-sheet-reject"
        />
      </View>
      <View style={TODO_SHEET_DUAL_ACTION_CELL_STYLE}>
        <EgDecorButton
          label={t('home.todoSheetApprove')}
          mode={mode}
          size="lg"
          figmaType="primary"
          onPress={onApprove}
          style={TODO_SHEET_DUAL_ACTION_BUTTON_STYLE}
          testID="home-todo-sheet-approve"
        />
      </View>
    </View>
  );
}

type TodoSheetDetailBodyProps = {
  item: HomeTodoItem;
  sheetContentMarginTop: number;
};

/**
 * 待办详情 · Hero 固定；字段区 `EgEdsAnimaDeformSwap` + `useEgSheets().expand()`（对齐 Showcase expand 插槽）。
 */
function TodoSheetDetailBody({ item, sheetContentMarginTop }: TodoSheetDetailBodyProps) {
  const { t } = useTranslation();
  const { mode, spacing, colors } = useEdsTheme();
  const deformActive = useEgSheetsExpandContentActive();
  const { expand } = useEgSheets();

  const handleExpandPress = useCallback(() => {
    expand();
  }, [expand]);

  const { detail } = item;
  const cryptoSymbol = edsCryptoSymbolForCurrency(item.currency);
  const iconPx = edsPx(spacing['avatar-3xl']);
  const businessLabel =
    detail.businessType === 'paymentRequest'
      ? t('home.todoSheetBusinessPaymentRequest')
      : t('home.todoSheetBusinessWithdrawal');
  const remarkText = detail.remark?.trim() ? detail.remark : t('home.todoSheetRemarkEmpty');
  const memoText = detail.memo?.trim() ? detail.memo : t('home.todoSheetMemoEmpty');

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
    /** 对齐 `db3d268` · `viewDetails.marginTop`（展开 / 查看详情 → 底栏）。 */
    expandWrap: {
      marginTop: edsPx(spacing['spacing-5']),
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
            name={detail.initiatorName}
            size="xs"
            colorIndex={detail.initiatorColorIndex}
            accessibilityLabel={detail.initiatorName}
          />
          <SceneText variant="bodyMedium" numberOfLines={1}>
            {detail.initiatorName}
          </SceneText>
        </View>
        <SceneText variant="bodySmallSecondary" numberOfLines={1}>
          {maskEmail(detail.initiatorEmail)}
        </SceneText>
      </View>
    </DetailFieldRow>
  );

  const summaryFieldsWithInitiator = (
    <EgDataList
      sceneContentInset={edsSceneContentInset(spacing)}
      rowGap={edsPx(spacing['spacing-0'])}
    >
      {initiatorRow}
      <DetailFieldRow label={t('home.todoSheetTo')}>
        <SceneText variant="body" numberOfLines={1} style={{ textAlign: 'right' }}>
          {truncateAddress(detail.recipientAddress)}
        </SceneText>
      </DetailFieldRow>
      <DetailFieldRow label={t('home.todoSheetTime')}>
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
    <EgDataList
      sceneContentInset={edsSceneContentInset(spacing)}
      rowGap={edsPx(spacing['spacing-0'])}
    >
      {initiatorRow}
      <DetailFieldRow label={t('home.todoSheetSender')}>
        <SceneText variant="body" style={{ textAlign: 'right' }}>
          {detail.senderAddress}
        </SceneText>
      </DetailFieldRow>
      <DetailFieldRow label={t('home.todoSheetReceiverParty')}>
        <SceneText variant="body" style={{ textAlign: 'right' }}>
          {detail.recipientAddress}
        </SceneText>
      </DetailFieldRow>
      <DetailFieldRow label={t('home.todoSheetPayoutWallet')}>
        <SceneText variant="body" style={{ textAlign: 'right' }}>
          {detail.payoutWalletName}
        </SceneText>
      </DetailFieldRow>
      <DetailFieldRow label={t('home.todoSheetMemo')}>
        <SceneText variant="body" style={{ textAlign: 'right' }}>
          {memoText}
        </SceneText>
      </DetailFieldRow>
      <DetailFieldRow label={t('home.todoSheetTime')}>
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

  return (
    <View style={styles.root}>
      <View style={styles.hero}>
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
          {`${item.amount} ${item.currency}`}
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
        from={summaryFieldsWithInitiator}
        to={fullFieldsWithInitiator}
        flowMeasure="from"
      />

      {!deformActive ? (
        <View
          style={styles.expandWrap}
          accessibilityRole="button"
          accessible
          accessibilityLabel={t('home.todoSheetExpand')}
        >
          <Pressable onPress={handleExpandPress} style={styles.expandRow}>
            <EgLink
              mode={mode}
              size="md"
              tone="brand"
              label={t('home.todoSheetExpand')}
              onPress={handleExpandPress}
            />
            <EgSymbol
              name="eds-arrow-down-ios"
              mode={mode}
              displayPx={14}
              strokeColorToken="stroke-color-brand"
              accessibilityLabel=""
            />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

/** 首页待办 Sheet · deform 展开 + 通过/驳回走全局验证浮层（不关 Sheet）。 */
export function HomeTodoDetailSheet({
  visible,
  item,
  onDismiss,
  onNavigateToApprovalVerify = () => {},
}: HomeTodoDetailSheetProps) {
  const { mode, spacing } = useEdsTheme();

  const handleDismiss = useCallback(() => {
    Keyboard.dismiss();
    onDismiss();
  }, [onDismiss]);

  const openApprovalVerify = useCallback(
    (action: HomeTodoApprovalAction) => {
      if (!item) {
        return;
      }
      Keyboard.dismiss();
      onNavigateToApprovalVerify({ action, item });
    },
    [item, onNavigateToApprovalVerify],
  );

  const openApproveVerify = useCallback(() => {
    openApprovalVerify('approve');
  }, [openApprovalVerify]);

  const openRejectVerify = useCallback(() => {
    openApprovalVerify('reject');
  }, [openApprovalVerify]);

  const sheetContentMarginTop = useMemo(() => {
    const sheetsChrome = egNavBarScrollContentReserve(
      0,
      edsPx(spacing['spacing-4']),
      edsPx(spacing['spacing-2']),
    );
    return edsPx(spacing['spacing-9']) - sheetsChrome;
  }, [spacing]);

  const detailActions = useMemo(
    () => (
      <TodoSheetApprovalActions
        mode={mode}
        spacing={spacing}
        onApprove={openApproveVerify}
        onReject={openRejectVerify}
      />
    ),
    [mode, openApproveVerify, openRejectVerify, spacing],
  );

  if (!visible || item === null) {
    return null;
  }

  return (
    <EgSheets
      visible
      onDismiss={handleDismiss}
      mode={mode}
      {...cregisEgSheetsScrollEdgeProps}
      showRight
      dismissible
      detents={['adaptive', 'large']}
      initialDetent="adaptive"
      actions={detailActions}
    >
      <View style={{ alignSelf: 'stretch' }}>
        <TodoSheetDetailBody item={item} sheetContentMarginTop={sheetContentMarginTop} />
      </View>
    </EgSheets>
  );
}