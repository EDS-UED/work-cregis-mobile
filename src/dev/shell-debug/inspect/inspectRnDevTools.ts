type InspectorFrame = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type RnTouchedViewData = {
  hierarchy: Array<{
    name: string | null;
    getInspectorData: (findNodeHandle?: unknown) => {
      measure: (
        callback: (
          x: number,
          y: number,
          width: number,
          height: number,
          pageX: number,
          pageY: number,
        ) => void,
      ) => void;
      props: Record<string, unknown>;
    };
  }>;
  selectedIndex: number | null;
  props: Record<string, unknown>;
  frame: InspectorFrame;
  pointerY: number;
  closestInstance?: unknown;
  closestPublicInstance?: unknown;
};

type RendererConfig = {
  getInspectorDataForViewAtPoint?: (
    inspectedView: unknown,
    locationX: number,
    locationY: number,
    callback: (viewData: RnTouchedViewData) => void,
  ) => void;
};

type ReactRenderer = {
  rendererConfig?: RendererConfig;
};

type ReactDevToolsHook = {
  renderers?: Map<unknown, ReactRenderer> | Record<string, ReactRenderer>;
  on?: (eventName: string, handler: (payload: { renderer: ReactRenderer }) => void) => void;
};

function readDevToolsHook(): ReactDevToolsHook | null {
  const hook = (globalThis as { __REACT_DEVTOOLS_GLOBAL_HOOK__?: ReactDevToolsHook })
    .__REACT_DEVTOOLS_GLOBAL_HOOK__;
  return hook ?? null;
}

function listRenderers(hook: ReactDevToolsHook): ReactRenderer[] {
  const { renderers } = hook;
  if (!renderers) {
    return [];
  }
  if (typeof (renderers as Map<unknown, ReactRenderer>).values === 'function') {
    return Array.from((renderers as Map<unknown, ReactRenderer>).values());
  }
  return Object.values(renderers as Record<string, ReactRenderer>);
}

export function hasReactNativeInspector(): boolean {
  const hook = readDevToolsHook();
  if (!hook) {
    return false;
  }
  return listRenderers(hook).some(
    (renderer) => renderer.rendererConfig?.getInspectorDataForViewAtPoint != null,
  );
}

/** 走 RN DevTools renderer 的原生 hit-test，坐标相对 `inspectedView`。 */
export function getInspectorDataForViewAtPoint(
  inspectedView: unknown,
  locationX: number,
  locationY: number,
): Promise<RnTouchedViewData | null> {
  const hook = readDevToolsHook();
  if (!hook || inspectedView == null) {
    return Promise.resolve(null);
  }

  const renderers = listRenderers(hook);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: RnTouchedViewData | null) => {
      if (settled) {
        return;
      }
      settled = true;
      resolve(value);
    };

    let pending = 0;
    for (const renderer of renderers) {
      const inspect = renderer.rendererConfig?.getInspectorDataForViewAtPoint;
      if (!inspect) {
        continue;
      }
      pending += 1;
      try {
        inspect(inspectedView, locationX, locationY, (viewData) => {
          if (viewData?.hierarchy?.length) {
            finish(viewData);
            return;
          }
          pending -= 1;
          if (pending <= 0) {
            finish(null);
          }
        });
      } catch {
        pending -= 1;
      }
    }

    if (pending <= 0) {
      finish(null);
      return;
    }

    setTimeout(() => finish(null), 400);
  });
}
