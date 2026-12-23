import * as Clipboard from 'expo-clipboard';

/** Dev Inspect 专用复制；仅限 shell-debug UI 内调用。 */
export async function copyDevInspectText(text: string): Promise<boolean> {
  const value = text.trim();
  if (!value) {
    return false;
  }
  try {
    await Clipboard.setStringAsync(value);
    return true;
  } catch {
    return false;
  }
}
