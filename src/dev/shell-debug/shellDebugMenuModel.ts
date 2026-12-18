import type { EgMenuItem } from '@/eds/menu';

/** Desktop `launcherColumn` / iOS 26+ 系统 Menu 自上而下：Clean → Model → Dev → QA。 */
export const SHELL_DEBUG_MENU_ITEMS_CANONICAL: EgMenuItem[] = [
  { id: 'clean', label: 'Clean', icon: 'eds-clear', destructive: true },
  { id: 'model', label: 'Model', icon: 'eds-star' },
  { id: 'dev', label: 'Dev', icon: 'eds-sign-hashtag' },
  { id: 'qa', label: 'QA', icon: 'eds-coffee' },
];

/**
 * iOS 26+ `Menu` + `placement="top"` — 自下而上贴触发器，数据源须与视觉顺序相反。
 * RN 浮层 — 自上而下绘制，用 canonical 顺序。
 */
export const SHELL_DEBUG_MENU_ITEMS_NATIVE_IOS: EgMenuItem[] = [
  { id: 'qa', label: 'QA', icon: 'eds-coffee' },
  { id: 'dev', label: 'Dev', icon: 'eds-sign-hashtag' },
  { id: 'model', label: 'Model', icon: 'eds-star' },
  { id: 'clean', label: 'Clean', icon: 'eds-clear', destructive: true },
];

export function resolveShellDebugMenuItems(nativeIosMenu: boolean): EgMenuItem[] {
  return nativeIosMenu ? SHELL_DEBUG_MENU_ITEMS_NATIVE_IOS : SHELL_DEBUG_MENU_ITEMS_CANONICAL;
}