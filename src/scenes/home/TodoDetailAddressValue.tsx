import { StyleSheet, View } from 'react-native';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { SceneText } from '@/scenes/shared/SceneText';
import { formatDetailAddressOverflow } from '@/utils/formatDetailAddressOverflow';

type TodoDetailAddressValueProps = {
  address: string;
};

/** 待办详情 · 发送方 / 接收方地址（前 6 … 后 6 · 中段 tertiary）。 */
export function TodoDetailAddressValue({ address }: TodoDetailAddressValueProps) {
  const { spacing } = useEdsTheme();
  const parts = formatDetailAddressOverflow(address);

  if (!parts.ellipsis) {
    return (
      <SceneText variant="body" numberOfLines={1} style={{ textAlign: 'right' }}>
        {parts.full}
      </SceneText>
    );
  }

  return (
    <View
      style={styles.row}
      accessibilityLabel={parts.full}
      accessible
    >
      <SceneText variant="body" style={styles.segment}>
        {parts.head}
      </SceneText>
      <SceneText variant="bodySmallSecondary" style={styles.segment}>
        {parts.ellipsis}
      </SceneText>
      <SceneText variant="body" style={styles.segment}>
        {parts.tail}
      </SceneText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignItems: 'center',
    maxWidth: '100%',
    gap: 0,
  },
  segment: {
    textAlign: 'right',
  },
});