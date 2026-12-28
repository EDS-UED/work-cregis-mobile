import {
  collectHostFibers,
  defaultSelectedIndex,
  isInspectFiber,
  ownerHierarchy,
  readFiberFromPublicInstance,
  readFiberName,
} from '@/dev/shell-debug/inspect/inspectRnFiber';
import {
  getInspectorDataForViewAtPoint,
  hasReactNativeInspector,
} from '@/dev/shell-debug/inspect/inspectRnDevTools';
import { measureInspectFiber, measureViewInWindow } from '@/dev/shell-debug/inspect/measureInspectFiber';
import type { InspectFiber, InspectFrame, InspectPickSession } from '@/dev/shell-debug/inspect/inspectTypes';

export type InspectPickResult = {
  session: InspectPickSession;
  frame: InspectFrame;
};

function sessionFromHostFiber(hostFiber: InspectFiber): InspectPickSession {
  const fibers = ownerHierarchy(hostFiber);
  return {
    fibers,
    hostFiber,
    selectedIndex: defaultSelectedIndex(fibers),
  };
}

async function pickByFiberHitTest(
  inspectRoot: unknown,
  pageX: number,
  pageY: number,
): Promise<InspectPickResult | null> {
  const rootFiber = readFiberFromPublicInstance(inspectRoot);
  if (!rootFiber) {
    return null;
  }

  const hosts = collectHostFibers(rootFiber);
  let best: { fiber: InspectFiber; frame: InspectFrame; area: number } | null = null;

  for (const fiber of hosts) {
    const frame = await measureInspectFiber(fiber);
    if (!frame || frame.width <= 0 || frame.height <= 0) {
      continue;
    }
    const inside =
      pageX >= frame.left &&
      pageX <= frame.left + frame.width &&
      pageY >= frame.top &&
      pageY <= frame.top + frame.height;
    if (!inside) {
      continue;
    }
    const area = frame.width * frame.height;
    if (!best || area <= best.area) {
      best = { fiber, frame, area };
    }
  }

  if (!best) {
    return null;
  }

  return {
    session: sessionFromHostFiber(best.fiber),
    frame: best.frame,
  };
}

function resolveHostFiberFromViewData(viewData: {
  closestPublicInstance?: unknown;
  closestInstance?: unknown;
}): InspectFiber | null {
  const fromPublic = readFiberFromPublicInstance(viewData.closestPublicInstance);
  if (fromPublic) {
    return fromPublic;
  }
  if (isInspectFiber(viewData.closestInstance)) {
    return viewData.closestInstance;
  }
  return null;
}

export async function pickRnInspectAtPoint(input: {
  inspectRoot: unknown;
  pageX: number;
  pageY: number;
}): Promise<InspectPickResult | null> {
  const { inspectRoot, pageX, pageY } = input;
  const rootFrame = await measureViewInWindow(inspectRoot);
  const locationX = rootFrame ? pageX - rootFrame.left : pageX;
  const locationY = rootFrame ? pageY - rootFrame.top : pageY;

  if (hasReactNativeInspector()) {
    const viewData = await getInspectorDataForViewAtPoint(inspectRoot, locationX, locationY);
    if (viewData) {
      const hostFiber = resolveHostFiberFromViewData(viewData);
      if (hostFiber) {
        const session = sessionFromHostFiber(hostFiber);
        if (typeof viewData.selectedIndex === 'number' && session.fibers[viewData.selectedIndex]) {
          session.selectedIndex = viewData.selectedIndex;
        }
        const nativeFrame =
          viewData.frame.width > 0 && viewData.frame.height > 0 ? viewData.frame : null;
        const measured =
          nativeFrame ??
          (await measureInspectFiber(session.fibers[session.selectedIndex] ?? hostFiber));
        if (!measured) {
          return null;
        }
        return { session, frame: measured };
      }

      if (viewData.hierarchy.length > 0) {
        const fibers: InspectFiber[] = [];
        const session: InspectPickSession = {
          fibers,
          hostFiber: null,
          selectedIndex: viewData.selectedIndex ?? Math.max(viewData.hierarchy.length - 1, 0),
        };
        return {
          session: {
            ...session,
            fibers: viewData.hierarchy.map((item, index) => ({
              tag: 0,
              type: item.name ?? `Node${index}`,
              memoizedProps: (viewData.props ?? {}) as Record<string, unknown>,
              return: null,
              child: null,
              sibling: null,
              stateNode: null,
            })),
          },
          frame: viewData.frame,
        };
      }
    }
  }

  return pickByFiberHitTest(inspectRoot, pageX, pageY);
}

export async function rebuildInspectSelection(
  session: InspectPickSession,
  selectedIndex: number,
  fallbackFrame?: InspectFrame | null,
): Promise<InspectPickResult | null> {
  const fiber = session.fibers[selectedIndex];
  if (!fiber) {
    return null;
  }
  const frame =
    (await measureInspectFiber(fiber)) ??
    (await measureInspectFiber(session.hostFiber)) ??
    fallbackFrame ??
    null;
  if (!frame) {
    return null;
  }
  return {
    session: { ...session, selectedIndex },
    frame,
  };
}

export function inspectHierarchyLabel(session: InspectPickSession, index: number): string {
  const fiber = session.fibers[index];
  return fiber ? readFiberName(fiber) : `Node ${index}`;
}
