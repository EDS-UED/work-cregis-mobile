import { useIsFocused } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { useEgSideToolbarWindow } from '@/hooks/useEgSideToolbarWindow';
import {
  EG_SIDE_TOOLBAR_ACTIONS_TOP,
  EG_SIDE_TOOLBAR_CENTER_FROM_EDGE,
} from '@/scenes/home/homeSideToolbarMetrics';
import {
  HomeNavNoticeGlassNav,
  HomeNavScanGlassNav,
  HomeNavUserGlassNav,
} from '@/scenes/home/HomeNavBarParts';
import { edsPx } from '@/utils/edsTheme';

/** 折叠屏横向 · 顶栏 icon 移入侧边工具栏（DS `EgSideToolbarColumn` 规则；Tab 仍由系统承载）。 */
export function HomeSideToolbar() {
  const focused = useIsFocused();
  const sideToolbar = useEgSideToolbarWindow();
  const insets = useSafeAreaInsets();
  const { spacing } = useEdsTheme();

  if (!focused || !sideToolbar || insets.right <= 0) {
    return null;
  }

  const gap = edsPx(spacing['spacing-3']);
  const padBottom = edsPx(spacing['spacing-4']);
  const edgePadding = Math.max(0, 2 * EG_SIDE_TOOLBAR_CENTER_FROM_EDGE - insets.right);

  return (
    <View pointerEvents="box-none" style={styles.host}>
      <View
        pointerEvents="box-none"
        style={[
          styles.column,
          {
            width: insets.right,
            paddingTop: insets.top + EG_SIDE_TOOLBAR_ACTIONS_TOP,
            paddingBottom: insets.bottom + padBottom,
            paddingRight: edgePadding,
            gap,
          },
        ]}
      >
        <HomeNavScanGlassNav />
        <HomeNavNoticeGlassNav />
        <HomeNavUserGlassNav />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
  },
  column: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
  },
});