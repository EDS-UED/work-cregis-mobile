import { Alert, DevSettings } from 'react-native';

const PREFERENCE_KEYS = ['cregis-locale', 'cregis-theme-preference', 'cregis-currency-unit'] as const;

async function deleteSecurePreferences() {
  try {
    const SecureStore = await import('expo-secure-store');
    await Promise.all(
      PREFERENCE_KEYS.map((key) =>
        SecureStore.deleteItemAsync(key).catch(() => undefined),
      ),
    );
  } catch {
    // SecureStore unavailable — reload still resets in-memory zustand.
  }
}

async function runShellDebugClean() {
  await deleteSecurePreferences();
  DevSettings.reload();
}

/** Clean · 清空本地偏好并重载（对齐 Desktop `resetAllUserCreatedData` + reload）。 */
export function promptShellDebugClean() {
  Alert.alert(
    'Clean',
    '将删除本地偏好设置并重新加载应用。',
    [
      { text: '取消', style: 'cancel' },
      {
        text: '清理',
        style: 'destructive',
        onPress: () => {
          void runShellDebugClean();
        },
      },
    ],
  );
}