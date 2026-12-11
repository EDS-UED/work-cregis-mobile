import type { ComponentType } from 'react';

/** 其它 Tab 栈在首次聚焦时再 `require`（与 RN Tab 一致 · 避免 iOS 26 原生 Tab 预挂载全栈）。 */
export function tabStackWhenFocused(
  loader: () => ComponentType<object>,
): ComponentType<object> {
  let cached: ComponentType<object> | null = null;
  return function TabStackScreen(props: object) {
    if (!cached) {
      cached = loader();
    }
    const Screen = cached;
    return <Screen {...props} />;
  };
}