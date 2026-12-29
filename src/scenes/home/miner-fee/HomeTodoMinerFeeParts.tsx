import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgReddot } from '@/eds/feedback';
import { EgSymbol } from '@/eds/home-ui';
import { EgLink } from '@/eds/link-button';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  formatHomeTodoMinerFeeQuoteLine,
  HOME_TODO_MINER_FEE_SPEEDS,
  resolveHomeTodoMinerFeeSpeedQuote,
  type HomeTodoMinerFeeOption,
  type HomeTodoMinerFeeQuote,
  type HomeTodoMinerFeeSpeed,
} from '@/scenes/home/homeTodoMinerFee';
import { SceneText } from '@/scenes/shared/SceneText';
import { SheetChooserCard } from '@/scenes/shared/SheetChooserCard';
import { sheetChooserCardGap } from '@/scenes/shared/sheetChooserCardLayout';
import type { HomeTodoItem } from '@/store';
import { edsPx } from '@/utils/edsTheme';

const SPEED_LABEL_KEYS: Record<HomeTodoMinerFeeSpeed, string> = {
  fast: 'home.minerFeeSpeedFast',
  normal: 'home.minerFeeSpeedNormal',
  slow: 'home.minerFeeSpeedSlow',
};

const SPEED_DOT_TOKENS = {
  fast: 'status-success',
  normal: 'status-warning',
  slow: 'status-danger',
} as const;

export function HomeTodoMinerFeeFeedback({
  tone,
  text,
  onRecharge,
}: {
  tone: 'notes' | 'danger';
  text: string;
  onRecharge?: () => void;
}) {
  const { t } = useTranslation();
  const { mode, colors, spacing } = useEdsTheme();
  const danger = tone === 'danger';
  const iconPx = edsPx(spacing['symbol-sm']);

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: edsPx(spacing['spacing-1']),
      }}
    >
      <EgSymbol
        name={danger ? 'eds-warning-fill' : 'eds-information-fill'}
        mode={mode}
        size="sm"
        displayPx={iconPx}
        fillTone="primary"
        strokeColorToken={danger ? 'status-danger' : undefined}
        accessibilityLabel=""
      />
      <View
        style={{
          flex: 1,
          minWidth: 0,
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          columnGap: edsPx(spacing['spacing-1']),
        }}
      >
        <SceneText
          variant={danger ? 'bodySmall' : 'bodySmallSecondary'}
          style={danger ? { color: String(colors['status-danger']) } : undefined}
        >
          {text}
        </SceneText>
        {onRecharge ? (
          <EgLink
            mode={mode}
            size="sm"
            tone="brand"
            label={t('home.minerFeeRecharge')}
            onPress={onRecharge}
            testID="home-todo-miner-fee-recharge"
          />
        ) : null}
      </View>
    </View>
  );
}

/** 费率副文案 · `0.00x ETH ≈ $x.xx`。 */
export function MinerFeeQuoteSecondaryLine({ quote }: { quote: HomeTodoMinerFeeQuote }) {
  return (
    <SceneText variant="bodySmallSecondary">
      {formatHomeTodoMinerFeeQuoteLine(quote)}
    </SceneText>
  );
}

export function HomeTodoMinerFeeSpeedOptions({
  item,
  selected,
  customQuote,
  onSelect,
  onOpenCustom,
}: {
  item: HomeTodoItem;
  selected: HomeTodoMinerFeeOption;
  customQuote: HomeTodoMinerFeeQuote | null;
  onSelect: (option: HomeTodoMinerFeeOption) => void;
  onOpenCustom: () => void;
}) {
  const { t } = useTranslation();
  const { mode, colors, spacing } = useEdsTheme();
  const cardGap = sheetChooserCardGap(spacing);
  const customLabel = t('home.customize');

  return (
    <View style={{ alignSelf: 'stretch', gap: cardGap }}>
      {HOME_TODO_MINER_FEE_SPEEDS.map((speed) => {
        const quote = resolveHomeTodoMinerFeeSpeedQuote(item, speed);
        const label = t(SPEED_LABEL_KEYS[speed]);
        return (
          <SheetChooserCard
            key={speed}
            accessibilityLabel={`${label} ${formatHomeTodoMinerFeeQuoteLine(quote)}`}
            onPress={() => onSelect(speed)}
            testID={`home-todo-miner-fee-${speed}`}
            selected={selected === speed}
          >
            <View style={{ gap: edsPx(spacing['spacing-1']) }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: edsPx(spacing['spacing-2']),
                }}
              >
                <EgReddot
                  mode={mode}
                  style={{ backgroundColor: String(colors[SPEED_DOT_TOKENS[speed]]) }}
                  accessibilityLabel=""
                />
                <SceneText variant="bodyMediumStrong">{label}</SceneText>
              </View>
              <MinerFeeQuoteSecondaryLine quote={quote} />
            </View>
          </SheetChooserCard>
        );
      })}
      {customQuote ? (
        <SheetChooserCard
          accessibilityLabel={`${customLabel} ${formatHomeTodoMinerFeeQuoteLine(customQuote)}`}
          onPress={onOpenCustom}
          testID="home-todo-miner-fee-custom"
          selected={selected === 'custom'}
        >
          <View style={{ gap: edsPx(spacing['spacing-1']) }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: edsPx(spacing['spacing-0']),
              }}
            >
              <SceneText variant="bodyMediumStrong">{customLabel}</SceneText>
              <EgSymbol
                name="eds-arrow-right-mini-ios"
                mode={mode}
                size="xs"
                strokeColorToken="stroke-base-primary"
                accessibilityLabel=""
              />
            </View>
            <MinerFeeQuoteSecondaryLine quote={customQuote} />
          </View>
        </SheetChooserCard>
      ) : (
        <SheetChooserCard
          accessibilityLabel={customLabel}
          onPress={onOpenCustom}
          testID="home-todo-miner-fee-custom"
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: edsPx(spacing['spacing-2']),
            }}
          >
            <EgSymbol name="eds-gear-fill" mode={mode} size="sm" fillTone="primary" accessibilityLabel="" />
            <SceneText variant="bodyMediumStrong">{customLabel}</SceneText>
          </View>
        </SheetChooserCard>
      )}
    </View>
  );
}

export function HomeTodoMinerFeePaymentCard({
  title,
  tag,
  description,
  footer,
  selected = false,
  onPress,
  testID,
}: {
  title: string;
  tag?: ReactNode;
  description: string;
  footer?: ReactNode;
  selected?: boolean;
  onPress: () => void;
  testID: string;
}) {
  const { spacing } = useEdsTheme();

  return (
    <SheetChooserCard
      accessibilityLabel={`${title} ${description}`}
      onPress={onPress}
      testID={testID}
      selected={selected}
    >
      <View style={{ gap: edsPx(spacing['spacing-1']) }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: edsPx(spacing['spacing-1']),
          }}
        >
          <SceneText variant="bodyMediumStrong">{title}</SceneText>
          {tag}
        </View>
        <SceneText variant="bodySmallSecondary">{description}</SceneText>
        {footer ? (
          <View style={{ marginTop: edsPx(spacing['spacing-1']) }}>{footer}</View>
        ) : null}
      </View>
    </SheetChooserCard>
  );
}