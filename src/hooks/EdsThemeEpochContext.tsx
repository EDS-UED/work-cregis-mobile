import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { Appearance } from 'react-native';

import { useEffectiveThemeMode } from '@/hooks/useEffectiveTheme';
import { useAppStore } from '@/store';

const EdsThemeEpochContext = createContext(0);

/** 主题 effective mode 变更代数 · 供 `EgGlass` / TabBar 等原生层 remount。 */
export function useEdsThemeEpoch() {
  return useContext(EdsThemeEpochContext);
}

export function EdsThemeEpochProvider({ children }: PropsWithChildren) {
  const mode = useEffectiveThemeMode();
  const themePreference = useAppStore((state) => state.themePreference);
  const [epoch, setEpoch] = useState(0);
  const skipInitial = useRef(true);

  /** QA / 个人中心「外观」覆盖须同步原生 `userInterfaceStyle`，否则 iOS 26 系统 TabBar / 玻璃仍跟系统。 */
  useEffect(() => {
    Appearance.setColorScheme(
      themePreference === 'system' ? 'unspecified' : themePreference,
    );
  }, [themePreference]);

  useEffect(() => {
    if (skipInitial.current) {
      skipInitial.current = false;
      return;
    }
    setEpoch((value) => value + 1);
  }, [mode]);

  return (
    <EdsThemeEpochContext.Provider value={epoch}>{children}</EdsThemeEpochContext.Provider>
  );
}