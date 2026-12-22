export type InspectPropertyItem = {
  label: string;
  value: string;
  copyLine: string;
};

export type InspectCodeLanguage = 'rn' | 'css';

export type InspectCodeSectionId = 'layout' | 'style' | 'typography' | 'css';

export type InspectCodeSection = {
  id: InspectCodeSectionId;
  title: string;
  content: string;
  /** `rn` = 当前 React Native 代码；`css` 预留给后续 CSS 扩展。 */
  language: InspectCodeLanguage;
};

export type InspectFrame = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type InspectHierarchyItem = {
  name: string;
  index: number;
};

export type RnInspectInfo = {
  label: string;
  ancestor: string | null;
  selectedIndex: number;
  hierarchy: InspectHierarchyItem[];
  properties: InspectPropertyItem[];
  usageSnippet: string;
  codeSections: InspectCodeSection[];
  frame: InspectFrame;
  copyBundle: string;
};

export type InspectFiber = {
  tag: number;
  type: unknown;
  elementType?: unknown;
  memoizedProps: Record<string, unknown> | null;
  memoizedState?: unknown;
  return: InspectFiber | null;
  child: InspectFiber | null;
  sibling: InspectFiber | null;
  stateNode: unknown;
  _debugOwner?: InspectFiber | null;
};

export type InspectPickSession = {
  fibers: InspectFiber[];
  hostFiber: InspectFiber | null;
  selectedIndex: number;
};
