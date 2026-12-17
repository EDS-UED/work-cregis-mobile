import type { EgMenuItem } from '@/eds/menu';

/** iOS 系统 Menu（`placement="top"`）自下而上展开 — 数组末项贴触发器；自上而下须 Clean → QA。 */
export const SHELL_DEBUG_MENU_ITEMS: EgMenuItem[] = [
  { id: 'qa', label: 'QA', icon: 'eds-coffee' },
  { id: 'dev', label: 'Dev', icon: 'eds-sign-hashtag' },
  { id: 'model', label: 'Model', icon: 'eds-star' },
  { id: 'clean', label: 'Clean', icon: 'eds-clear', destructive: true },
];