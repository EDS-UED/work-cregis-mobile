import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';

import { EgAvatar } from '@/eds/button-glass';
import { EgDivider, EgSymbol } from '@/eds/home-ui';
import { EgInput } from '@/eds/input';
import { EgLink } from '@/eds/link-button';
import { EgDecorButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { EgTag } from '@/eds/tag';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type {
  AmlAutoRule,
  AmlOutflowSettings,
  AmlRuleAlertRecipient,
  AmlRuleCoin,
} from '@/scenes/aml/amlAutoRulesMock';
import { SceneText } from '@/scenes/shared/SceneText';
import { formatMobileDateTime } from '@/utils/formatMobileDateTime';
import { edsPx } from '@/utils/edsTheme';

type AmlRuleDetailSheetProps = {
  rule: AmlAutoRule | null;
  enabled: boolean;
  onDismiss: () => void;
  /** 交易密码通过后才改启用状态。详情保持打开。 */
  onToggleRequest: (next: boolean) => void;
};

type DetailVerifyStep = 'confirm' | 'password' | null;

const PASSWORD_MASK = '•';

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

const COIN_CRITERIA_PREVIEW_COUNT = 3;

function CoinRow({ coin }: { coin: AmlRuleCoin }) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: edsPx(spacing['spacing-3']),
      }}
    >
      <EgSymbol
        name={coin.symbol}
        mode={mode}
        displayPx={edsPx(spacing['avatar-md'])}
        accessibilityLabel={coin.label}
      />
      <View style={{ flex: 1, minWidth: 0, gap: edsPx(spacing['spacing-05']) }}>
        <SceneText variant="bodyMediumStrong" numberOfLines={1}>
          {coin.label}
        </SceneText>
        <SceneText variant="bodySmallSecondary">
          {t('home.amlRuleReceiveAmount', { amount: coin.amount, unit: coin.unit })}
        </SceneText>
      </View>
    </View>
  );
}

function CoinCriteria({ coins }: { coins: AmlRuleCoin[] }) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const [expanded, setExpanded] = useState(false);
  const canToggle = coins.length > COIN_CRITERIA_PREVIEW_COUNT;
  const visibleCoins = expanded ? coins : coins.slice(0, COIN_CRITERIA_PREVIEW_COUNT);
  const toggleLabel = expanded ? t('home.collapse') : t('home.amlRuleCoinsExpand');

  return (
    <View style={{ gap: edsPx(spacing['spacing-3']) }}>
      {visibleCoins.map((coin) => (
        <CoinRow key={coin.id} coin={coin} />
      ))}
      {canToggle ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={toggleLabel}
          accessibilityState={{ expanded }}
          onPress={() => setExpanded((current) => !current)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'flex-start',
            gap: edsPx(spacing['spacing-05']),
          }}
        >
          <View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <EgLink mode={mode} size="sm" tone="brand" label={toggleLabel} />
          </View>
          <EgSymbol
            name={expanded ? 'eds-arrow-up-mini-ios' : 'eds-arrow-down-mini-ios'}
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

function RecipientLine({ person }: { person: AmlRuleAlertRecipient }) {
  const { spacing } = useEdsTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: edsPx(spacing['spacing-2']),
      }}
    >
      <EgAvatar name={person.name} size="sm" accessibilityLabel={person.name} />
      <View style={{ flex: 1, minWidth: 0, gap: edsPx(spacing['spacing-05']) }}>
        <SceneText variant="bodyMediumStrong" numberOfLines={1}>
          {person.name}
        </SceneText>
        <SceneText variant="bodySmallSecondary" numberOfLines={1}>
          {person.email}
        </SceneText>
      </View>
    </View>
  );
}

function AlertRecipients({
  inApp,
  email,
}: {
  inApp: AmlRuleAlertRecipient;
  email: AmlRuleAlertRecipient;
}) {
  const { t } = useTranslation();
  const { spacing } = useEdsTheme();

  return (
    <FieldBlock label={t('home.amlRuleDetailAlertRecipient')}>
      <View style={{ gap: edsPx(spacing['spacing-3']) }}>
        <FieldBlock label={t('home.amlRuleDetailInAppNotice')}>
          <RecipientLine person={inApp} />
        </FieldBlock>
        <FieldBlock label={t('home.amlRuleDetailEmailNotice')}>
          <RecipientLine person={email} />
        </FieldBlock>
      </View>
    </FieldBlock>
  );
}

function InflowDetail({ rule }: { rule: AmlAutoRule }) {
  const { t } = useTranslation();
  const { mode } = useEdsTheme();

  return (
    <>
      <SceneText variant="title">{t('home.amlRuleDetailTrigger')}</SceneText>
      <FieldBlock label={t('home.amlRuleWaas')}>
        <SceneText variant="bodySemibold">{rule.waasProject}</SceneText>
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <FieldBlock label={t('home.amlFilterProvider')}>
        <SceneText variant="bodySemibold">{rule.provider}</SceneText>
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <FieldBlock label={t('home.amlRuleDetailCoins')}>
        <CoinCriteria key={rule.id} coins={rule.coins} />
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <FieldBlock label={t('home.amlRuleDetailRisk')}>
        <SceneText variant="body">
          {rule.provider === 'Chainalysis'
            ? t('home.amlRuleDetailRiskBodyChainalysis')
            : t('home.amlRuleDetailRiskBodyElliptic', { value: rule.riskThreshold })}
        </SceneText>
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <AlertRecipients inApp={rule.alertRecipient} email={rule.emailRecipient} />
    </>
  );
}

function OutflowDetail({ rule, settings }: { rule: AmlAutoRule; settings: AmlOutflowSettings }) {
  const { t } = useTranslation();
  const { mode } = useEdsTheme();
  const waasPayout = rule.scope === 'apiWithdraw';
  const onOff = (on: boolean) => (on ? t('home.amlRuleSwitchOn') : t('home.amlRuleSwitchOff'));

  return (
    <>
      <SceneText variant="title">{t('home.amlRuleDetailTriggerCondition')}</SceneText>
      <FieldBlock label={t('home.amlRuleDetailPayoutType')}>
        <SceneText variant="bodySemibold">{t(rule.nameKey)}</SceneText>
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <FieldBlock label={t(waasPayout ? 'home.amlRuleDetailWaasName' : 'home.amlRuleDetailWalletName')}>
        <SceneText variant="bodySemibold">{waasPayout ? rule.waasProject : rule.wallet}</SceneText>
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <FieldBlock label={t('home.amlRuleDetailSkipAddressBook')}>
        <SceneText variant="bodySemibold">{onOff(settings.skipAddressBook)}</SceneText>
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <FieldBlock label={t('home.amlRuleDetailSkipTeamAddress')}>
        <SceneText variant="bodySemibold">{onOff(settings.skipTeamInternal)}</SceneText>
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <FieldBlock label={t('home.amlRuleDetailCoins')}>
        <CoinCriteria key={rule.id} coins={rule.coins} />
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <FieldBlock label={t('home.amlRuleDetailDataProvider')}>
        <SceneText variant="bodySemibold">{rule.provider}</SceneText>
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <FieldBlock label={t('home.amlRuleDetailQueryNode')}>
        <SceneText variant="body">{t('home.amlRuleDetailQueryNodeBody')}</SceneText>
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <FieldBlock label={t('home.amlRuleDetailRisk')}>
        <SceneText variant="body">
          {rule.provider === 'Chainalysis'
            ? t('home.amlRuleDetailOutflowRiskChainalysis')
            : t('home.amlRuleDetailOutflowRiskElliptic')}
        </SceneText>
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <FieldBlock label={t('home.amlRuleDetailRiskControl')}>
        <SceneText variant="body">
          {settings.riskControl === 'reject'
            ? t('home.amlRuleDetailRiskControlReject')
            : t('home.amlRuleDetailRiskControlAlert')}
        </SceneText>
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <FieldBlock label={t('home.amlRuleDetailException')}>
        <SceneText variant="body">
          {settings.exceptionHandling === 'designated'
            ? t('home.amlRuleDetailExceptionDesignated', { name: settings.exceptionHandler })
            : t('home.amlRuleDetailExceptionSkip')}
        </SceneText>
      </FieldBlock>
      <EgDivider variant="module" mode={mode} />
      <AlertRecipients inApp={settings.inAppRecipient} email={settings.emailRecipient} />
    </>
  );
}

/** 流入与流出共用规则信息；触发区按方向分开。 */
export function AmlRuleDetailSheet({
  rule,
  enabled,
  onDismiss,
  onToggleRequest,
}: AmlRuleDetailSheetProps) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const [verifyStep, setVerifyStep] = useState<DetailVerifyStep>(null);
  const [pendingNext, setPendingNext] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordRevealed, setPasswordRevealed] = useState(false);
  const ruleId = rule?.id ?? null;
  const [verifyRuleId, setVerifyRuleId] = useState<string | null>(ruleId);
  if (ruleId !== verifyRuleId) {
    setVerifyRuleId(ruleId);
    setVerifyStep(null);
    setPassword('');
    setPasswordRevealed(false);
  }
  const statusLabel = enabled ? t('home.amlRuleDetailOn') : t('home.amlRuleDetailOff');
  const sectionGap = edsPx(spacing['spacing-4']);

  const closeVerify = () => {
    setVerifyStep(null);
    setPassword('');
    setPasswordRevealed(false);
  };

  const confirmPassword = () => {
    if (password.length === 0) return;
    onToggleRequest(pendingNext);
    closeVerify();
  };

  return (
    <>
    <EgSheets
      visible={rule != null}
      onDismiss={onDismiss}
      mode={mode}
      title={t('home.amlRuleDetailTitle')}
      showTitle
      showLeft={false}
      showRight
      dismissible
      detents={['large']}
      initialDetent="large"
      testID="aml-rule-detail-sheet"
      actions={
        rule ? (
          <EgDecorButton
            label={enabled ? t('home.amlRuleDetailDisable') : t('home.amlRuleDetailEnable')}
            mode={mode}
            size="lg"
            figmaType="primary"
            onPress={() => {
              setPendingNext(!enabled);
              setVerifyStep('confirm');
            }}
            style={{ alignSelf: 'stretch' }}
            testID="aml-rule-detail-toggle"
          />
        ) : null
      }
    >
      {rule ? (
        <View style={{ gap: sectionGap }}>
          <SceneText variant="title">{t('home.amlRuleDetailInfo')}</SceneText>
          <FieldBlock label={t('home.amlRuleDetailRuleName')}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                alignSelf: 'flex-start',
                gap: edsPx(spacing['spacing-2']),
              }}
            >
              <SceneText variant="bodySemibold" style={{ flexShrink: 1 }} numberOfLines={1}>
                {rule.name}
              </SceneText>
              <EgTag
                family={enabled ? 'status' : 'system'}
                status={enabled ? 'success' : undefined}
                variant="subtle"
                size="sm"
                rowAlign
                mode={mode}
                label={statusLabel}
                accessibilityLabel={statusLabel}
              />
            </View>
          </FieldBlock>
          <FieldBlock label={t('home.amlRuleDetailRuleNumber')}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: edsPx(spacing['spacing-2']),
              }}
            >
              <SceneText variant="bodySemibold">{rule.amlId}</SceneText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('home.amlCopy')}
                hitSlop={edsPx(spacing['spacing-2'])}
                onPress={() => {
                  void Clipboard.setStringAsync(rule.amlId);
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
            </View>
          </FieldBlock>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: edsPx(spacing['spacing-2']),
            }}
          >
            <EgAvatar name={rule.creator} size="sm" accessibilityLabel={rule.creator} />
            <SceneText variant="bodySmallSecondary" style={{ flex: 1 }}>
              {`${rule.creator} | ${t('home.amlRuleDetailCreatedAt')} ${formatMobileDateTime(rule.detailCreatedAt)}`}
            </SceneText>
          </View>
          <EgDivider variant="module" mode={mode} />

          {rule.direction === 'outflow' && rule.outflow ? (
            <OutflowDetail rule={rule} settings={rule.outflow} />
          ) : (
            <InflowDetail rule={rule} />
          )}
        </View>
      ) : null}
    </EgSheets>
    <EgSheets
      visible={rule != null && verifyStep != null}
      onDismiss={closeVerify}
      mode={mode}
      showTitle={false}
      showLeft={false}
      showRight={verifyStep === 'password'}
      dismissible
      detents={['medium']}
      initialDetent="medium"
      testID="aml-rule-detail-verify-sheet"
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
            testID="aml-rule-detail-password-confirm"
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
              testID="aml-rule-detail-confirm-action"
            />
            <EgDecorButton
              label={t('home.amlRuleToggleCancel')}
              mode={mode}
              size="lg"
              figmaType="secondary"
              onPress={closeVerify}
              style={{ alignSelf: 'stretch' }}
              testID="aml-rule-detail-confirm-cancel"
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
        <SceneText variant="title" style={{ textAlign: 'center' }}>
          {pendingNext ? t('home.amlRuleToggleConfirmOn') : t('home.amlRuleToggleConfirmOff')}
        </SceneText>
      )}
    </EgSheets>
    </>
  );
}
