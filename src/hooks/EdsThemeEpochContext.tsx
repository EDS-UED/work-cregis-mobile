import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { useEffectiveThemeMode } from '@/hooks/useEffectiveTheme';

const EdsThemeEpochContext = createContext(0);

/** 主题 effective mode 变更代数 · 供 `EgGlass` / TabBar 等原生层 remount。 */
export function useEdsThemeEpoch() {
  return useContext(EdsThemeEpochContext);
}

export function EdsThemeEpochProvider({ children }: PropsWithChildren) {
  const mode = useEffectiveThemeMode();
  const [epoch, setEpoch] = useState(0);
  const skipInitial = useRef(true);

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