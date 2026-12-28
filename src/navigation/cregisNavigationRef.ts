import { useEffect, useState } from 'react';
import { createNavigationContainerRef } from '@react-navigation/native';

import type { RootTabParamList } from '@/navigation/types';

export const cregisNavigationRef = createNavigationContainerRef<RootTabParamList>();

/** 协作列表自绘标题，没有系统 / overlay 顶栏。邀请条贴状态栏，不按导航高度下移。 */
const INVITE_BANNER_NO_NAV_ROUTES = new Set(['CollaborationList']);

type RouteListener = (name: string | undefined) => void;

let focusedRouteName: string | undefined;
const routeListeners = new Set<RouteListener>();

export function setCregisFocusedRouteName(name: string | undefined) {
  if (focusedRouteName === name) {
    return;
  }
  focusedRouteName = name;
  routeListeners.forEach((listener) => listener(name));
}

export function useCregisFocusedRouteName(): string | undefined {
  const [name, setName] = useState(focusedRouteName);

  useEffect(() => {
    const unsubscribe = subscribeCregisFocusedRouteName(setName);
    if (cregisNavigationRef.isReady()) {
      setCregisFocusedRouteName(cregisNavigationRef.getCurrentRoute()?.name);
    }
    return unsubscribe;
  }, []);

  return name;
}

function subscribeCregisFocusedRouteName(listener: RouteListener) {
  routeListeners.add(listener);
  listener(focusedRouteName);
  return () => {
    routeListeners.delete(listener);
  };
}

export function inviteBannerSitsBelowStatusBar(routeName: string | undefined): boolean {
  return routeName != null && INVITE_BANNER_NO_NAV_ROUTES.has(routeName);
}

export function cregisNavigateHome(screen: string, params?: object) {
  if (!cregisNavigationRef.isReady()) {
    return;
  }
  cregisNavigationRef.navigate('Home', { screen, params } as never);
}

/** 多签流程结束回到首页待办（根宿主无 stack navigation 时使用）。 */
export function cregisPopHomeMain() {
  cregisNavigateHome('HomeMain');
}