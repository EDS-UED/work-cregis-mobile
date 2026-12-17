import type { EgMenuItem } from '@/eds/menu';

export const SHELL_DEBUG_MENU_ITEMS: EgMenuItem[] = [
  { id: 'clean', label: 'Clean', icon: 'eds-clear', destructive: true },
  { id: 'model', label: 'Model', icon: 'eds-star' },
  { id: 'dev', label: 'Dev', icon: 'eds-sign-hashtag' },
  { id: 'qa', label: 'QA', icon: 'eds-coffee' },
];