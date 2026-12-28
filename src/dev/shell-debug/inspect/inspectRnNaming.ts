import { normalizeInspectName, readFiberName } from '@/dev/shell-debug/inspect/inspectRnFiber';
import type { InspectFiber } from '@/dev/shell-debug/inspect/inspectTypes';

const GENERIC_HOST_NAMES = new Set([
  'View',
  'Text',
  'Image',
  'ScrollView',
  'TextInput',
  'Switch',
  'ActivityIndicator',
  'Modal',
  'Fragment',
  'Unknown',
  'Anonymous',
]);

const ATOMIC_GRAPHIC_NAMES = new Set(['Image', 'EgSymbol']);

export function isGenericHostName(name: string): boolean {
  return GENERIC_HOST_NAMES.has(normalizeInspectName(name));
}

export function isAtomicGraphicName(name: string): boolean {
  const normalized = normalizeInspectName(name);
  return ATOMIC_GRAPHIC_NAMES.has(normalized) || normalized.startsWith('EgIcon');
}

/**
 * 点谁是谁：只看当前选中节点自己是什么，不向祖先借名。
 * R1 原子图形 → R2 组件自身 → R3 Text 叶子 → R5 RN 宿主名。
 */
export function resolveInspectPrimaryLabel(fiber: InspectFiber | null, fallbackName: string): string {
  const name = fiber ? readFiberName(fiber) : normalizeInspectName(fallbackName);
  if (isAtomicGraphicName(name)) {
    return name === 'Image' ? 'Image' : name;
  }
  if (name === 'Text' || name === 'RCTText' || name === 'RCTVirtualText') {
    return 'Text';
  }
  return name;
}

/** 最近具名祖先；纯宿主层返回 null，避免祖先列变成一串 View。 */
export function resolveInspectAncestorName(
  fibers: InspectFiber[],
  selectedIndex: number,
): string | null {
  for (let index = selectedIndex - 1; index >= 0; index -= 1) {
    const name = readFiberName(fibers[index]);
    if (!isGenericHostName(name)) {
      return name;
    }
  }
  return null;
}
