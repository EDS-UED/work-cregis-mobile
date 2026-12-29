import { useCallback } from 'react';
import { Keyboard, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgDangerButton, EgDecorButton, EgOptionButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

type HomeTodoConfirmSheetProps = {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  hideCancel?: boolean;
  extraConfirmLabel?: string;
  onConfirm: () => void;
  onExtraConfirm?: () => void;
  onDismiss: () => void;
  confirmTestID?: string;
  confirmDanger?: boolean;
};

const ACTION_CELL = { flex: 1, minWidth: 0 } as const;
const ACTION_BUTTON = { alignSelf: 'stretch', width: '100%' } as const;

/** 待办确认 / 引导 · `EgSheets`。 */
export function HomeTodoConfirmSheet({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel,
  hideCancel = false,
  extraConfirmLabel,
  onConfirm,
  onExtraConfirm,
  onDismiss,
  confirmTestID,
  confirmDanger = false,
}: HomeTodoConfirmSheetProps) {
  const { t } = useTranslation();
  const ConfirmButton = confirmDanger ? EgDangerButton : EgDecorButton;
  const { mode, spacing } = useEdsTheme();

  const handleDismiss = useCallback(() => {
    Keyboard.dismiss();
    onDismiss();
  }, [onDismiss]);

  return (
    <EgSheets
      visible={visible}
      onDismiss={handleDismiss}
      mode={mode}
      {...cregisEgSheetsScrollEdgeProps}
      showRight
      dismissible
      detents={['adaptive']}
      initialDetent="adaptive"
      actions={
        <View
          style={{
            flexDirection: extraConfirmLabel ? 'column' : 'row',
            alignSelf: 'stretch',
            width: '100%',
            gap: edsPx(spacing['spacing-2']),
          }}
        >
          {extraConfirmLabel && onExtraConfirm ? (
            <EgDecorButton
              label={extraConfirmLabel}
              mode={mode}
              size="lg"
              figmaType="primary"
              onPress={onExtraConfirm}
              style={ACTION_BUTTON}
            />
          ) : null}
          <View
            style={{
              flexDirection: 'row',
              alignSelf: 'stretch',
              width: '100%',
              gap: edsPx(spacing['spacing-2']),
            }}
          >
            {hideCancel ? null : (
              <View style={ACTION_CELL}>
                <EgOptionButton
                  label={cancelLabel ?? t('home.todoConfirmCancel')}
                  mode={mode}
                  size="lg"
                  figmaType="primary"
                  onPress={handleDismiss}
                  style={ACTION_BUTTON}
                />
              </View>
            )}
            <View style={hideCancel ? { alignSelf: 'stretch', width: '100%' } : ACTION_CELL}>
              <ConfirmButton
                label={confirmLabel ?? t('home.todoConfirmOk')}
                mode={mode}
                size="lg"
                figmaType="primary"
                onPress={onConfirm}
                style={ACTION_BUTTON}
                testID={confirmTestID}
              />
            </View>
          </View>
        </View>
      }
    >
      <View style={{ alignSelf: 'stretch', gap: edsPx(spacing['spacing-3']) }}>
        <SceneText variant="title">{title}</SceneText>
        <SceneText variant="body">{body}</SceneText>
      </View>
    </EgSheets>
  );
}