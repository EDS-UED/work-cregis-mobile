import type { InspectFiber } from '@/dev/shell-debug/inspect/inspectTypes';

const HOST_COMPONENT_TAG = 5;
const HOST_TEXT_TAG = 6;
const HOST_SINGLE_TAG = 26;
const HOST_TEXT_EXTRA_TAG = 27;

const HOST_NAME_MAP: Record<string, string> = {
  RCTView: 'View',
  RCTText: 'Text',
  RCTVirtualText: 'Text',
  RCTImageView: 'Image',
  RCTScrollView: 'ScrollView',
  RCTScrollContentView: 'View',
  AndroidTextInput: 'TextInput',
  RCTSinglelineTextInputView: 'TextInput',
  RCTMultilineTextInputView: 'TextInput',
  RCTSwitch: 'Switch',
  AndroidSwitch: 'Switch',
};

export function isInspectFiber(value: unknown): value is InspectFiber {
  if (value == null || typeof value !== 'object') {
    return false;
  }
  const fiber = value as InspectFiber;
  return typeof fiber.tag === 'number' && 'memoizedProps' in fiber;
}

export function isHostFiber(fiber: InspectFiber): boolean {
  return (
    fiber.tag === HOST_COMPONENT_TAG ||
    fiber.tag === HOST_TEXT_TAG ||
    fiber.tag === HOST_SINGLE_TAG ||
    fiber.tag === HOST_TEXT_EXTRA_TAG
  );
}

export function readFiberFromPublicInstance(instance: unknown): InspectFiber | null {
  if (instance == null || typeof instance !== 'object') {
    return null;
  }
  const record = instance as Record<string, unknown>;
  const candidates = [
    record.__internalInstanceHandle,
    record._internalInstanceHandle,
    record._internalFiberInstanceHandleDEV,
  ];
  for (const candidate of candidates) {
    if (isInspectFiber(candidate)) {
      return candidate;
    }
  }
  return null;
}

export function readFiberName(fiber: InspectFiber): string {
  const type = fiber.elementType ?? fiber.type;
  if (typeof type === 'string') {
    return normalizeInspectName(type);
  }
  if (typeof type === 'function') {
    const fn = type as { displayName?: string; name?: string };
    return normalizeInspectName(fn.displayName || fn.name || 'Anonymous');
  }
  if (type != null && typeof type === 'object') {
    const wrapped = type as {
      displayName?: string;
      render?: { displayName?: string; name?: string };
      type?: { displayName?: string; name?: string };
    };
    const nested =
      wrapped.displayName ||
      wrapped.render?.displayName ||
      wrapped.render?.name ||
      wrapped.type?.displayName ||
      wrapped.type?.name;
    if (nested) {
      return normalizeInspectName(nested);
    }
  }
  return 'Unknown';
}

export function normalizeInspectName(name: string): string {
  return HOST_NAME_MAP[name] ?? name;
}

export function ownerHierarchy(fiber: InspectFiber): InspectFiber[] {
  const hierarchy: InspectFiber[] = [];
  let current: InspectFiber | null | undefined = fiber;
  const seen = new Set<InspectFiber>();
  while (current && !seen.has(current)) {
    seen.add(current);
    hierarchy.unshift(current);
    const owner: unknown = current._debugOwner;
    current = isInspectFiber(owner) ? owner : null;
  }
  return hierarchy;
}

export function findCurrentHostFiber(fiber: InspectFiber | null): InspectFiber | null {
  if (!fiber) {
    return null;
  }
  if (isHostFiber(fiber)) {
    return fiber;
  }
  let child = fiber.child;
  while (child) {
    const host = findCurrentHostFiber(child);
    if (host) {
      return host;
    }
    child = child.sibling;
  }
  return null;
}

export function readHostMemoizedProps(fiber: InspectFiber | null): Record<string, unknown> {
  const host = findCurrentHostFiber(fiber);
  if (!host?.memoizedProps || typeof host.memoizedProps !== 'object') {
    return {};
  }
  return host.memoizedProps;
}

export function readPublicInstanceFromFiber(fiber: InspectFiber | null): unknown {
  const host = findCurrentHostFiber(fiber);
  if (!host) {
    return null;
  }
  const stateNode = host.stateNode;
  if (stateNode == null || typeof stateNode !== 'object') {
    return stateNode;
  }
  const record = stateNode as Record<string, unknown>;
  const canonical = record.canonical;
  if (canonical != null && typeof canonical === 'object') {
    const publicInstance = (canonical as Record<string, unknown>).publicInstance;
    if (publicInstance != null) {
      return publicInstance;
    }
  }
  return stateNode;
}

export function collectHostFibers(root: InspectFiber, out: InspectFiber[] = []): InspectFiber[] {
  if (isHostFiber(root)) {
    out.push(root);
  }
  let child = root.child;
  while (child) {
    collectHostFibers(child, out);
    child = child.sibling;
  }
  return out;
}

export function defaultSelectedIndex(fibers: InspectFiber[]): number {
  if (fibers.length === 0) {
    return 0;
  }
  for (let index = fibers.length - 1; index > 0; index -= 1) {
    if (fibers[index].tag !== HOST_COMPONENT_TAG) {
      return index;
    }
  }
  return 0;
}
