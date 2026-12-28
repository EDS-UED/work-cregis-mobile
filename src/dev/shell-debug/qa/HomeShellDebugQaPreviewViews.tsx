import { StyleSheet, View } from 'react-native';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPx } from '@/utils/edsTheme';

type SkeletonRadiusKey = 'radius-xs' | 'radius-sm' | 'radius-md' | 'radius-full';

function SkeletonBar({
  width,
  height,
  borderRadiusKey = 'radius-sm',
}: {
  width: number | `${number}%`;
  height: number;
  borderRadiusKey?: SkeletonRadiusKey;
}) {
  const { colors, spacing } = useEdsTheme();
  return (
    <View
      style={{
        width,
        height,
        borderRadius: edsPx(spacing[borderRadiusKey]),
        backgroundColor: String(colors['material-card-shallow']),
      }}
    />
  );
}

export function HomeQaBalanceSkeleton() {
  const { spacing } = useEdsTheme();
  const gap = edsPx(spacing['spacing-2']);
  return (
    <View style={{ gap, alignSelf: 'stretch' }}>
      <SkeletonBar width="72%" height={36} borderRadiusKey="radius-md" />
      <SkeletonBar width={120} height={17} borderRadiusKey="radius-xs" />
    </View>
  );
}

const QA_HOME_QUICK_TILE_WIDTH_PX = 104;

export function HomeQaQuickActionsSkeleton() {
  const { spacing } = useEdsTheme();
  const gap = edsPx(spacing['spacing-2-5']);
  const tilePadding = edsPx(spacing['spacing-4']);
  const innerGap = edsPx(spacing['spacing-3']);
  return (
    <View style={[styles.quickRow, { gap }]}>
      {Array.from({ length: 4 }, (_, index) => (
        <View
          key={`qa-quick-skel-${index}`}
          style={{
            width: QA_HOME_QUICK_TILE_WIDTH_PX,
            alignItems: 'center',
            gap: innerGap,
            padding: tilePadding,
            borderRadius: edsPx(spacing['radius-md']),
          }}
        >
          <SkeletonBar width={24} height={24} borderRadiusKey="radius-xs" />
          <SkeletonBar width={48} height={13} borderRadiusKey="radius-xs" />
        </View>
      ))}
    </View>
  );
}

export function HomeQaTodoFilterSkeleton() {
  const { spacing } = useEdsTheme();
  const pillH = edsPx(spacing['spacing-8']);
  const gap = edsPx(spacing['spacing-2']);
  return (
    <View style={[styles.filterRow, { gap }]}>
      <SkeletonBar width={88} height={pillH} borderRadiusKey="radius-full" />
      <SkeletonBar width={96} height={pillH} borderRadiusKey="radius-full" />
      <SkeletonBar width={104} height={pillH} borderRadiusKey="radius-full" />
    </View>
  );
}

export function HomeQaTodoRowSkeleton() {
  const { spacing } = useEdsTheme();
  const gap = edsPx(spacing['spacing-2']);
  return (
    <View style={{ gap, alignSelf: 'stretch', paddingVertical: edsPx(spacing['spacing-2']) }}>
      <SkeletonBar width="46%" height={17} />
      <SkeletonBar width="78%" height={15} borderRadiusKey="radius-xs" />
    </View>
  );
}

export function HomeQaTodoSectionSkeleton({ rowCount = 3 }: { rowCount?: number }) {
  const { spacing } = useEdsTheme();
  const gap = edsPx(spacing['spacing-3']);
  return (
    <View style={{ gap, alignSelf: 'stretch' }}>
      <SkeletonBar width={96} height={21} borderRadiusKey="radius-xs" />
      <HomeQaTodoFilterSkeleton />
      <View style={{ gap: edsPx(spacing['spacing-1']) }}>
        {Array.from({ length: rowCount }, (_, index) => (
          <HomeQaTodoRowSkeleton key={`qa-todo-skel-${index}`} />
        ))}
      </View>
    </View>
  );
}

export function HomeQaTodoDataSkeletonList({ rowCount = 4 }: { rowCount?: number }) {
  const { spacing } = useEdsTheme();
  return (
    <View style={{ gap: edsPx(spacing['spacing-1']), alignSelf: 'stretch' }}>
      {Array.from({ length: rowCount }, (_, index) => (
        <HomeQaTodoRowSkeleton key={`qa-data-skel-${index}`} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignSelf: 'stretch',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'stretch',
  },
});