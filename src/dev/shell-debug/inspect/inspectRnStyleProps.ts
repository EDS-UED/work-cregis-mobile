const LAYOUT_KEYS = new Set([
  'alignContent',
  'alignItems',
  'alignSelf',
  'aspectRatio',
  'bottom',
  'columnGap',
  'direction',
  'display',
  'end',
  'flex',
  'flexBasis',
  'flexDirection',
  'flexGrow',
  'flexShrink',
  'flexWrap',
  'gap',
  'height',
  'justifyContent',
  'left',
  'margin',
  'marginBottom',
  'marginEnd',
  'marginHorizontal',
  'marginLeft',
  'marginRight',
  'marginStart',
  'marginTop',
  'marginVertical',
  'maxHeight',
  'maxWidth',
  'minHeight',
  'minWidth',
  'overflow',
  'padding',
  'paddingBottom',
  'paddingEnd',
  'paddingHorizontal',
  'paddingLeft',
  'paddingRight',
  'paddingStart',
  'paddingTop',
  'paddingVertical',
  'position',
  'right',
  'rowGap',
  'start',
  'top',
  'width',
  'zIndex',
]);

const TYPOGRAPHY_KEYS = new Set([
  'color',
  'fontFamily',
  'fontSize',
  'fontStyle',
  'fontVariant',
  'fontWeight',
  'includeFontPadding',
  'letterSpacing',
  'lineHeight',
  'textAlign',
  'textAlignVertical',
  'textDecorationColor',
  'textDecorationLine',
  'textDecorationStyle',
  'textShadowColor',
  'textShadowOffset',
  'textShadowRadius',
  'textTransform',
  'writingDirection',
]);

const SKIP_PROP_KEYS = new Set([
  'children',
  'style',
  'ref',
  'key',
  'forwardedRef',
  'collapsable',
]);

export function isInspectLayoutStyleKey(key: string): boolean {
  return LAYOUT_KEYS.has(key);
}

export function isInspectTypographyStyleKey(key: string): boolean {
  return TYPOGRAPHY_KEYS.has(key);
}

export function isInspectSkippedPropKey(key: string): boolean {
  return SKIP_PROP_KEYS.has(key);
}

export const INSPECT_LAYOUT_KEY_ORDER = [...LAYOUT_KEYS];
export const INSPECT_TYPOGRAPHY_KEY_ORDER = [...TYPOGRAPHY_KEYS];
