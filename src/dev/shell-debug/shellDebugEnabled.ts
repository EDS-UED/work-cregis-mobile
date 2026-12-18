/**
 * 与 Desktop `VITE_SHELL_DEBUG !== 'false'` 对齐。
 * - 本地 Metro / Dev Client（`__DEV__`）：默认开，可用 `EXPO_PUBLIC_SHELL_DEBUG=false` 关。
 * - EAS **preview** OTA：`__DEV__` 为 false，须在发布时设 `EXPO_PUBLIC_SHELL_DEBUG=true`（见 workflow）。
 * - **production** 渠道：不设 env → 壳层关闭。
 */
export function isShellDebugEnabled(): boolean {
  if (process.env.EXPO_PUBLIC_SHELL_DEBUG === 'false') {
    return false;
  }
  if (__DEV__) {
    return true;
  }
  return process.env.EXPO_PUBLIC_SHELL_DEBUG === 'true';
}