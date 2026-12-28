import { StyleSheet } from 'react-native';

import { buildRnInspectCssCode } from '@/dev/shell-debug/inspect/buildRnInspectCssCode';
import {
  formatInspectValue,
  formatRnStyleLiteral,
  roundInspectPx,
} from '@/dev/shell-debug/inspect/inspectRnFormat';
import {
  findCurrentHostFiber,
  readFiberName,
  readHostMemoizedProps,
} from '@/dev/shell-debug/inspect/inspectRnFiber';
import {
  resolveInspectAncestorName,
  resolveInspectPrimaryLabel,
} from '@/dev/shell-debug/inspect/inspectRnNaming';
import {
  INSPECT_LAYOUT_KEY_ORDER,
  INSPECT_TYPOGRAPHY_KEY_ORDER,
  isInspectLayoutStyleKey,
  isInspectSkippedPropKey,
  isInspectTypographyStyleKey,
} from '@/dev/shell-debug/inspect/inspectRnStyleProps';
import type {
  InspectCodeSection,
  InspectFiber,
  InspectFrame,
  InspectPickSession,
  InspectPropertyItem,
  RnInspectInfo,
} from '@/dev/shell-debug/inspect/inspectTypes';

const MOTION_PROP_KEYS = ['entering', 'exiting', 'layout', 'animatedProps'] as const;

function flattenStyle(style: unknown): Record<string, unknown> {
  const flattened = StyleSheet.flatten(style as never);
  if (!flattened || typeof flattened !== 'object') {
    return {};
  }
  return flattened as Record<string, unknown>;
}

function propertyItem(label: string, value: string, copyLine = `${label}: ${value}`): InspectPropertyItem {
  return { label, value, copyLine };
}

function collectSerializableProps(props: Record<string, unknown>): InspectPropertyItem[] {
  const items: InspectPropertyItem[] = [];
  for (const [key, raw] of Object.entries(props)) {
    if (isInspectSkippedPropKey(key)) {
      continue;
    }
    if (isInspectLayoutStyleKey(key) || isInspectTypographyStyleKey(key)) {
      continue;
    }
    const value = formatInspectValue(raw);
    if (value == null) {
      continue;
    }
    items.push(propertyItem(key, value, `${key}={${typeof raw === 'string' ? `'${raw}'` : value}}`));
  }
  return items;
}

function orderedStyleLines(
  style: Record<string, unknown>,
  keys: readonly string[],
  predicate: (key: string) => boolean,
): string[] {
  const remaining = new Set(Object.keys(style).filter(predicate));
  const lines: string[] = [];
  for (const key of keys) {
    if (!remaining.has(key)) {
      continue;
    }
    remaining.delete(key);
    lines.push(`${key}: ${formatRnStyleLiteral(style[key])}`);
  }
  for (const key of [...remaining].sort()) {
    lines.push(`${key}: ${formatRnStyleLiteral(style[key])}`);
  }
  return lines;
}

function detectMotion(props: Record<string, unknown>, style: Record<string, unknown>): string {
  for (const key of MOTION_PROP_KEYS) {
    if (props[key] != null) {
      return key;
    }
  }
  if (style.transform != null) {
    return 'transform';
  }
  return 'none';
}

function readTextChildren(props: Record<string, unknown>): string | null {
  const children = props.children;
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children);
  }
  if (Array.isArray(children) && children.every((item) => typeof item === 'string' || typeof item === 'number')) {
    return children.map(String).join('');
  }
  return null;
}

function buildUsageSnippet(label: string, props: Record<string, unknown>): string {
  const text = readTextChildren(props);
  const attrs: string[] = [];
  for (const [key, raw] of Object.entries(props)) {
    if (isInspectSkippedPropKey(key) || typeof raw === 'function') {
      continue;
    }
    const value = formatInspectValue(raw);
    if (value == null) {
      continue;
    }
    if (typeof raw === 'string') {
      attrs.push(`${key}="${raw}"`);
    } else if (typeof raw === 'boolean' && raw) {
      attrs.push(key);
    } else {
      attrs.push(`${key}={${value}}`);
    }
  }
  if (text != null && attrs.length === 0) {
    return `<${label}>${text}</${label}>`;
  }
  if (attrs.length === 0) {
    return `<${label} />`;
  }
  if (text != null && attrs.length <= 2) {
    return `<${label} ${attrs.join(' ')}>${text}</${label}>`;
  }
  if (attrs.length <= 2) {
    return `<${label} ${attrs.join(' ')} />`;
  }
  const open = [`<${label}`, ...attrs.map((attr) => `  ${attr}`)];
  return text != null ? [...open, `>${text}</${label}>`].join('\n') : [...open, '/>'].join('\n');
}

function section(
  id: InspectCodeSection['id'],
  title: string,
  lines: string[],
  language: InspectCodeSection['language'] = 'rn',
): InspectCodeSection | null {
  if (lines.length === 0) {
    return null;
  }
  return { id, title, content: lines.join('\n'), language };
}

function buildCopyBundle(info: Omit<RnInspectInfo, 'copyBundle'>): string {
  const lines: string[] = [`/* ${info.label} */`, info.usageSnippet, ''];
  for (const item of info.properties) {
    lines.push(`${item.label}: ${item.value}`);
  }
  for (const code of info.codeSections) {
    lines.push('', `/* ${code.title} */`, code.content);
  }
  return lines.join('\n').trim();
}

export function buildRnInspectInfo(
  session: InspectPickSession,
  selectedIndex: number,
  frame: InspectFrame,
): RnInspectInfo | null {
  const fiber = session.fibers[selectedIndex] ?? null;
  if (!fiber && session.fibers.length === 0) {
    return null;
  }

  const fallbackName = fiber ? readFiberName(fiber) : 'View';
  const label = resolveInspectPrimaryLabel(fiber, fallbackName);
  const ancestor = resolveInspectAncestorName(session.fibers, selectedIndex);
  const hostProps = readHostMemoizedProps(fiber);
  const ownProps =
    fiber?.memoizedProps && typeof fiber.memoizedProps === 'object' ? fiber.memoizedProps : hostProps;
  const flattenedStyle = flattenStyle(ownProps.style ?? hostProps.style);
  const hostFiber = findCurrentHostFiber(fiber);

  const properties: InspectPropertyItem[] = [];
  if (ancestor) {
    properties.push(propertyItem('ancestor', ancestor));
  }
  properties.push(
    propertyItem(
      'size',
      `${roundInspectPx(frame.width)} × ${roundInspectPx(frame.height)}`,
      `width: ${roundInspectPx(frame.width)}\nheight: ${roundInspectPx(frame.height)}`,
    ),
  );
  properties.push(
    propertyItem(
      'position',
      `${roundInspectPx(frame.left)}, ${roundInspectPx(frame.top)}`,
      `left: ${roundInspectPx(frame.left)}\ntop: ${roundInspectPx(frame.top)}`,
    ),
  );
  properties.push(propertyItem('motion', detectMotion(ownProps, flattenedStyle)));

  const hostName = hostFiber ? readFiberName(hostFiber) : null;
  if (hostName && hostName !== label) {
    properties.push(propertyItem('host', hostName));
  }

  const textChildren = readTextChildren(ownProps);
  if (textChildren) {
    properties.push(propertyItem('children', textChildren));
  }
  properties.push(...collectSerializableProps(ownProps));

  const layoutLines = orderedStyleLines(flattenedStyle, INSPECT_LAYOUT_KEY_ORDER, isInspectLayoutStyleKey);
  if (!('width' in flattenedStyle)) {
    layoutLines.unshift(`width: ${roundInspectPx(frame.width)}`);
  }
  if (!('height' in flattenedStyle)) {
    layoutLines.unshift(`height: ${roundInspectPx(frame.height)}`);
  }

  const typographyLines = orderedStyleLines(
    flattenedStyle,
    INSPECT_TYPOGRAPHY_KEY_ORDER,
    isInspectTypographyStyleKey,
  );
  const styleLines = orderedStyleLines(
    flattenedStyle,
    [],
    (key) => !isInspectLayoutStyleKey(key) && !isInspectTypographyStyleKey(key),
  );

  const codeSections: InspectCodeSection[] = [];
  const layoutSection = section('layout', '布局', layoutLines);
  const styleSection = section('style', '样式', styleLines);
  const typographySection = section('typography', '字体排版', typographyLines);
  if (layoutSection) {
    codeSections.push(layoutSection);
  }
  if (label === 'Text' && typographySection) {
    codeSections.push(typographySection);
  }
  if (styleSection) {
    codeSections.push(styleSection);
  }
  if (label !== 'Text' && typographySection) {
    codeSections.push(typographySection);
  }

  const cssSection = buildRnInspectCssCode({
    fiber,
    hostProps,
    flattenedStyle,
  });
  if (cssSection?.content.trim()) {
    codeSections.push(cssSection);
  }

  const usageSnippet = buildUsageSnippet(label, ownProps);
  const draft: Omit<RnInspectInfo, 'copyBundle'> = {
    label,
    ancestor,
    selectedIndex,
    hierarchy: session.fibers.map((entry, index) => ({
      name: readFiberName(entry),
      index,
    })),
    properties,
    usageSnippet,
    codeSections,
    frame,
  };

  return {
    ...draft,
    copyBundle: buildCopyBundle(draft),
  };
}
