import { StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';

import { useHideTabBarForInnerPage } from '@/hooks/useHideTabBarForInnerPage';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { ScanPageContent } from '@/scenes/home/ScanPageContent';
import { ScanPageShell } from '@/scenes/scan/ScanPageShell';

/** 扫码全屏 · Stack `Scan`（iOS 26+ / RN 栈统一 `ScanPageContent`）。 */
export function ScanScene() {
  const { colors } = useEdsTheme();
  const route = useRoute<RouteProp<HomeStackParamList, 'Scan'>>();

  useHideTabBarForInnerPage(true);

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: String(colors['material-same-black']) },
      ]}
      collapsable={false}
    >
      <ScanPageShell style={styles.flex}>
        <ScanPageContent intent={route.params?.intent} />
      </ScanPageShell>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'visible',
  },
  flex: {
    flex: 1,
  },
});
