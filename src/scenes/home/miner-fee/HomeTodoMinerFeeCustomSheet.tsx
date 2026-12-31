import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Keyboard, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgInput, EgSheetInputGroup, type EgSheetInputBinding } from '@/eds/input';
import { EgDecorButton, EgOptionButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { EgTab } from '@/eds/tab';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  useEgSheetsKeyboardAvoidance,
  type EgSheetsFieldNode,
} from '@/hooks/useEgSheetsKeyboardAvoidance';
import {
  buildHomeTodoMinerFeeCustomQuote,
  formatHomeTodoMinerFeeQuoteLine,
  isHomeTodoMinerFeeCustomDraftValid,
  sanitizeHomeTodoMinerFeeInput,
  type HomeTodoMinerFeeCustomDraft,
  type HomeTodoMinerFeeCustomMode,
} from '@/scenes/home/homeTodoMinerFee';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { SceneText } from '@/scenes/shared/SceneText';
import type { HomeTodoItem } from '@/store';
import { edsPx } from '@/utils/edsTheme';

const ACTION_CELL = { flex: 1, minWidth: 0 } as const;
const ACTION_BUTTON = { alignSelf: 'stretch', width: '100%' } as const;

type CustomField = Exclude<keyof HomeTodoMinerFeeCustomDraft, 'mode'>;

const FIELDS: Record<CustomField, { labelKey: string; unit: string }> = {
  feeRate: { labelKey: 'home.minerFeeFeeRate', unit: 'sats/vB' },
  maxFee: { labelKey: 'home.minerFeeMaxFee', unit: 'GWEI' },
  maxPriorityFee: { labelKey: 'home.minerFeeMaxPriorityFee', unit: 'GWEI' },
  gasPrice: { labelKey: 'home.minerFeeGasPrice', unit: 'GWEI' },
  gasLimit: { labelKey: 'home.minerFeeGasLimit', unit: 'GAS' },
};

const MODE_FIELDS: Record<HomeTodoMinerFeeCustomMode, readonly CustomField[]> = {
  advanced: ['maxFee', 'maxPriorityFee', 'gasLimit'],
  normal: ['gasPrice', 'gasLimit'],
};

type CustomFormContextValue = {
  form: HomeTodoMinerFeeCustomDraft;
  visible: boolean;
  autoFocus: boolean;
  onChange: (field: CustomField, value: string) => void;
  onFieldFocus: (node: EgSheetsFieldNode | null) => void;
};

const CustomFormContext = createContext<CustomFormContextValue | null>(null);

function CustomFieldInput({
  field,
  value,
  binding,
  onChange,
  onFieldFocus,
}: {
  field: CustomField;
  value: string;
  binding: EgSheetInputBinding;
  onChange: (field: CustomField, value: string) => void;
  onFieldFocus: (node: EgSheetsFieldNode | null) => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const label = t(FIELDS[field].labelKey);
  const containerRef = useRef<EgSheetsFieldNode>(null);

  return (
    <View ref={containerRef} collapsable={false} style={{ gap: edsPx(spacing['spacing-2']) }}>
      <SceneText variant="bodyMediumStrong">{label}</SceneText>
      <EgInput
        {...binding}
        mode={mode}
        value={value}
        placeholder="0"
        keyboardType="decimal-pad"
        showClear={false}
        showUnit
        unit={FIELDS[field].unit}
        accessibilityLabel={label}
        onFocus={() => onFieldFocus(containerRef.current)}
        onChangeText={(next) => onChange(field, sanitizeHomeTodoMinerFeeInput(next))}
        testID={`home-todo-miner-fee-input-${field}`}
      />
    </View>
  );
}

/** `EgTab` 只在切换 Tab 时换正文，输入值经 context 实时下发。 */
function CustomFields({ fields }: { fields: readonly CustomField[] }) {
  const { mode, spacing } = useEdsTheme();
  const context = useContext(CustomFormContext);
  if (!context) {
    return null;
  }
  const { form, visible, autoFocus, onChange, onFieldFocus } = context;
  return (
    <EgSheetInputGroup
      fields={fields}
      mode={mode}
      active={visible}
      autoFocus={autoFocus}
      style={{ alignSelf: 'stretch', gap: edsPx(spacing['spacing-4']) }}
      testID="home-todo-miner-fee-input-control"
    >
      {(field, binding) => (
        <CustomFieldInput
          key={field}
          field={field}
          value={form[field]}
          binding={binding}
          onChange={onChange}
          onFieldFocus={onFieldFocus}
        />
      )}
    </EgSheetInputGroup>
  );
}

export function HomeTodoMinerFeeCustomPageBody({
  visible,
  inputEnabled = visible,
  item,
  form,
  setForm,
  onChange,
}: {
  visible: boolean;
  /** Lg 落定后再允许自动聚焦（栈内自定义页 · 与验证输入同序）。 */
  inputEnabled?: boolean;
  item: HomeTodoItem;
  form: HomeTodoMinerFeeCustomDraft;
  setForm: (update: (current: HomeTodoMinerFeeCustomDraft) => HomeTodoMinerFeeCustomDraft) => void;
  onChange: (field: CustomField, value: string) => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const { keyboardInset, onFieldFocus } = useEgSheetsKeyboardAvoidance(inputEnabled);
  const [entered, setEntered] = useState(false);
  const [focusGate, setFocusGate] = useState(false);
  useEffect(() => {
    if (!inputEnabled) {
      setFocusGate(false);
      setEntered(false);
      return;
    }
    setFocusGate(false);
    setEntered(false);
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setFocusGate(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [inputEnabled]);
  const inputActive = inputEnabled && focusGate;
  const handleFieldFocus = useCallback(
    (node: EgSheetsFieldNode | null) => {
      setEntered(true);
      onFieldFocus(node);
    },
    [onFieldFocus],
  );
  return (
    <CustomFormContext.Provider
      value={{
        form,
        visible: inputActive,
        autoFocus: inputActive && !entered,
        onChange,
        onFieldFocus: handleFieldFocus,
      }}
    >
      <View
        style={{
          alignSelf: 'stretch',
          gap: edsPx(spacing['spacing-4']),
          paddingBottom: keyboardInset,
        }}
      >
        {item.minerFeeNetwork === 'bitcoin' ? (
          <CustomFields fields={['feeRate']} />
        ) : (
          <EgTab
            mode={mode}
            items={[
              { id: 'advanced', label: t('home.minerFeeAdvancedMode') },
              { id: 'normal', label: t('home.minerFeeNormalMode') },
            ]}
            selectedId={form.mode}
            onSelect={(id) =>
              setForm((current) => ({ ...current, mode: id as HomeTodoMinerFeeCustomMode }))
            }
            accessibilityLabel={t('home.customize')}
          >
            <CustomFields key={form.mode} fields={MODE_FIELDS[form.mode]} />
          </EgTab>
        )}
        <View style={{ gap: edsPx(spacing['spacing-1']) }}>
          <SceneText variant="bodySmallSecondary">{t('home.minerFeePreview')}</SceneText>
          <SceneText variant="bodyMediumStrong">
            {formatHomeTodoMinerFeeQuoteLine(buildHomeTodoMinerFeeCustomQuote(item, form))}
          </SceneText>
        </View>
      </View>
    </CustomFormContext.Provider>
  );
}

/** 壳内栈页 · 本地 form 状态，避免 `pushPage` 快照 props 不随父级刷新。 */
export function HomeTodoMinerFeeCustomStackPage({
  visible,
  inputEnabled = visible,
  item,
  initialDraft,
  onFormChange,
}: {
  visible: boolean;
  inputEnabled?: boolean;
  item: HomeTodoItem;
  initialDraft: HomeTodoMinerFeeCustomDraft;
  onFormChange: (draft: HomeTodoMinerFeeCustomDraft) => void;
}) {
  const [form, setForm] = useState(initialDraft);
  const [presented, setPresented] = useState(visible);
  if (visible !== presented) {
    setPresented(visible);
    if (visible) {
      setForm(initialDraft);
      onFormChange(initialDraft);
    }
  }
  const patchForm = (update: (current: HomeTodoMinerFeeCustomDraft) => HomeTodoMinerFeeCustomDraft) => {
    setForm((current) => {
      const next = update(current);
      onFormChange(next);
      return next;
    });
  };
  const handleFieldChange = useCallback(
    (field: CustomField, value: string) => {
      setForm((current) => {
        const next = { ...current, [field]: value };
        onFormChange(next);
        return next;
      });
    },
    [onFormChange],
  );
  return (
    <HomeTodoMinerFeeCustomPageBody
      visible={visible}
      inputEnabled={inputEnabled}
      item={item}
      form={form}
      setForm={patchForm}
      onChange={handleFieldChange}
    />
  );
}

export function HomeTodoMinerFeeCustomActions({
  form,
  item,
  onCancel,
  onSave,
}: {
  form: HomeTodoMinerFeeCustomDraft;
  item: HomeTodoItem;
  onCancel: () => void;
  onSave: (draft: HomeTodoMinerFeeCustomDraft) => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignSelf: 'stretch',
        width: '100%',
        gap: edsPx(spacing['spacing-2']),
      }}
    >
      <View style={ACTION_CELL}>
        <EgOptionButton
          label={t('home.todoConfirmCancel')}
          mode={mode}
          size="lg"
          figmaType="primary"
          onPress={onCancel}
          style={ACTION_BUTTON}
        />
      </View>
      <View style={ACTION_CELL}>
        <EgDecorButton
          label={t('home.quickServiceSave')}
          mode={mode}
          size="lg"
          figmaType="primary"
          disabled={!isHomeTodoMinerFeeCustomDraftValid(item, form)}
          onPress={() => onSave(form)}
          style={ACTION_BUTTON}
          testID="home-todo-miner-fee-custom-save"
        />
      </View>
    </View>
  );
}

/** 矿工费 · 自定义下级 Sheet（独立 EgSheets · 非栈场景备用）。 */
export function HomeTodoMinerFeeCustomSheet({
  visible,
  item,
  draft,
  onSave,
  onDismiss,
}: {
  visible: boolean;
  item: HomeTodoItem;
  draft: HomeTodoMinerFeeCustomDraft;
  onSave: (draft: HomeTodoMinerFeeCustomDraft) => void;
  onDismiss: () => void;
}) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const [form, setForm] = useState(draft);
  const [presented, setPresented] = useState(visible);
  if (visible !== presented) {
    setPresented(visible);
    if (visible) {
      setForm(draft);
    }
  }

  const [closing, setClosing] = useState(false);
  if (!visible && closing) {
    setClosing(false);
  }
  const shown = visible && !closing;

  const handleDismiss = useCallback(() => {
    Keyboard.dismiss();
    onDismiss();
  }, [onDismiss]);
  const handleCancel = useCallback(() => {
    Keyboard.dismiss();
    setClosing(true);
  }, []);

  const handleSave = useCallback(
    (next: HomeTodoMinerFeeCustomDraft) => {
      Keyboard.dismiss();
      onSave(next);
    },
    [onSave],
  );

  const onChangeField = useCallback((field: CustomField, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  }, []);

  return (
    <EgSheets
      visible={shown}
      onDismiss={handleDismiss}
      onBack={handleCancel}
      mode={mode}
      {...cregisEgSheetsScrollEdgeProps}
      title={t('home.customize')}
      showTitle
      showRight={false}
      detents={['large']}
      initialDetent="large"
      flushToEdges
      dismissible
      testID="home-todo-miner-fee-custom-sheet"
      actions={
        <HomeTodoMinerFeeCustomActions
          form={form}
          item={item}
          onCancel={handleCancel}
          onSave={handleSave}
        />
      }
    >
      <HomeTodoMinerFeeCustomPageBody
        visible={shown}
        item={item}
        form={form}
        setForm={setForm}
        onChange={onChangeField}
      />
    </EgSheets>
  );
}
