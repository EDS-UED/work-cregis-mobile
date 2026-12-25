import { createContext, useContext, type ReactNode } from 'react';

/** 哪个 Tab 根上展示哪套冻结主页（互不影响）。 */
export type HomeMainSceneVariant = 'layout39' | 'layoutCurrent';

const HomeMainSceneVariantContext = createContext<HomeMainSceneVariant>('layout39');

export function HomeMainSceneVariantProvider({
  variant,
  children,
}: {
  variant: HomeMainSceneVariant;
  children: ReactNode;
}) {
  return (
    <HomeMainSceneVariantContext.Provider value={variant}>
      {children}
    </HomeMainSceneVariantContext.Provider>
  );
}

export function useHomeMainSceneVariant(): HomeMainSceneVariant {
  return useContext(HomeMainSceneVariantContext);
}