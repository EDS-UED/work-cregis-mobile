/** 与 Desktop `VITE_SHELL_DEBUG !== 'false'` 对齐；仅 __DEV__ 挂载壳层。 */
export function isShellDebugEnabled(): boolean {
  if (!__DEV__) {
    return false;
  }
  return process.env.EXPO_PUBLIC_SHELL_DEBUG !== 'false';
}