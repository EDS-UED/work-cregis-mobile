import { useCallback, useEffect, useState } from 'react';
import { Keyboard, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgInput } from '@/eds/input';
import { EgDecorButton, EgOptionButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

type HomeTodoCallbackPushSheetProps = {
  visible: boolean;
  defaultUrl: string;
  onConfirm: (url: string) => void;
  onDismiss: () => void;
};

const ACTION_CELL = { flex: 1, minWidth: 0 } as const;
const ACTION_BUTTON = { alignSelf: 'stretch', width: '100%' } as const;

/** 异常回调 · 推单确认（回调 URL）。 */
export function HomeTodoCallbackPushSheet({
  visible,
  defaultUrl,
  onConfirm,
  onDismiss,
}: HomeTodoCallbackPushSheetProps) {
  const { t } = useTranslation();
  const { mode, spacing } = useEdsTheme();
  const [url, setUrl] = useState(defaultUrl);

  useEffect(() => {
    if (visible) {
      setUrl(defaultUrl);
    }
  }, [defaultUrl, visible]);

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
              onPress={handleDismiss}
              style={ACTION_BUTTON}
            />
          </View>
          <View style={ACTION_CELL}>
            <EgDecorButton
              label={t('home.todoCallbackPushConfirm')}
              mode={mode}
              size="lg"
              figmaType="primary"
              onPress={() => onConfirm(url.trim())}
              style={ACTION_BUTTON}
              testID="home-todo-callback-push-confirm"
            />
          </View>
        </View>
      }
    >
      <View style={{ alignSelf: 'stretch', gap: edsPx(spacing['spacing-3']) }}>
        <SceneText variant="title">{t('home.todoCallbackPushTitle')}</SceneText>
        <SceneText variant="body">{t('home.todoCallbackPushBody')}</SceneText>
        <SceneText variant="bodyMediumStrong">{t('home.todoCallbackUrl')}</SceneText>
        <EgInput
          mode={mode}
          value={url}
          onChangeText={setUrl}
          accessibilityLabel={t('home.todoCallbackUrl')}
          testID="home-todo-callback-url"
        />
      </View>
    </EgSheets>
  );
}