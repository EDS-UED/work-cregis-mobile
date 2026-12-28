import { useLayoutEffect, type ComponentRef, type RefObject } from 'react';
import type { View } from 'react-native';

import { DevInspectOverlay } from '@/dev/shell-debug/inspect/DevInspectOverlay';
import { useShellDebugDevInspectStore } from '@/dev/shell-debug/useShellDebugDevInspectStore';

type DevInspectHostProps = {
  inspectRootRef: RefObject<ComponentRef<typeof View> | null>;
};

/** 把业务根交给 Inspect，并挂点选覆盖层。参数面板仍由 Dev Sheet 呈现。 */
export function DevInspectHost({ inspectRootRef }: DevInspectHostProps) {
  const inspectArmed = useShellDebugDevInspectStore((state) => state.inspectArmed);
  const setInspectRoot = useShellDebugDevInspectStore((state) => state.setInspectRoot);

  useLayoutEffect(() => {
    setInspectRoot(inspectRootRef.current);
    return () => setInspectRoot(null);
  }, [inspectArmed, inspectRootRef, setInspectRoot]);

  return <DevInspectOverlay />;
}
