import { View } from 'react-native';

import { EgSymbol } from '@/eds/home-ui';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

/** EgToast 目前是空视图。发送成功用浮层胶囊，操作成功用居中灰卡，颜色和阴影走现有 token。 */
export function AddressFlowNotice({
  kind,
  label,
}: {
  kind: 'pill' | 'hud';
  label: string;
}) {
  const { colors, mode, spacing } = useEdsTheme();

  if (kind === 'pill') {
    return (
      <View
        accessibilityRole="alert"
        accessibilityLabel={label}
        style={{
          paddingHorizontal: edsPx(spacing['spacing-4']),
          paddingVertical: edsPx(spacing['spacing-2']),
          borderRadius: edsPx(spacing['radius-full']),
          backgroundColor: String(colors['box-flotation']),
          boxShadow: `0 ${edsPx(spacing['depth-lg'])}px ${edsPx(spacing['blur-lg'])}px 0 ${String(colors['effect-vulvar-deep'])}`,
        }}
      >
        <SceneText variant="bodySmall">{label}</SceneText>
      </View>
    );
  }

  const plate = edsPx(spacing['spacing-16']) * 2;

  return (
    <View
      accessibilityRole="alert"
      accessibilityLabel={label}
      style={{
        width: plate,
        height: plate,
        borderRadius: edsPx(spacing['radius-xl']),
        backgroundColor: String(colors['material-base-tertiary']),
        alignItems: 'center',
        justifyContent: 'center',
        gap: edsPx(spacing['spacing-3']),
      }}
    >
      <View
        style={{
          width: edsPx(spacing['avatar-lg']),
          height: edsPx(spacing['avatar-lg']),
          borderRadius: edsPx(spacing['radius-full']),
          borderWidth: edsPx(spacing['stroke-xl']),
          borderColor: String(colors['text-same-white']),
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <EgSymbol
          name="eds-tick"
          mode={mode}
          size="sm"
          strokeColorToken="text-same-white"
          accessibilityLabel=""
        />
      </View>
      <SceneText variant="bodySmall" style={{ color: String(colors['text-same-white']) }}>
        {label}
      </SceneText>
    </View>
  );
}
