import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Keyboard, StyleSheet } from 'react-native';
import {
  DefaultTheme,
  NavigationContainer,
  NavigationIndependentTree,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { EgEdsAnimaOverlayModal } from '@/eds/page-motion';
import { createCregisPageStackNavigator } from '@/navigation/createCregisPageStackNavigator';
import { CregisVerifyLauncherScreen } from '@/scenes/shared/CregisVerifyLauncherScreen';
import { CregisVerifyOverlayScreen } from '@/scenes/shared/CregisVerifyOverlayScreen';
import {
  CregisVerifyOverlayContext,
  type CregisVerifyPopOutcome,
} from '@/scenes/shared/cregisVerifyOverlayContext';
import { useEgVerifyStackScreenOptions } from '@/scenes/shared/useEgVerifyStackScreenOptions';
import { useCregisVerifyStore } from '@/store/useCregisVerifyStore';

type CregisVerifyStackParams = {
  Launcher: undefined;
  Verify: undefined;
};

const Stack = createCregisPageStackNavigator<CregisVerifyStackParams>();

const launcherScreenOptions = {
  headerShown: false,
  contentStyle: { backgroundColor: 'transparent' },
  cardStyle: { backgroundColor: 'transparent' },
} as const;

/**
 * 打断式验证 · Showcase `PageNavigationDemo` + `egVerifyScreenOptions`：
 * Launcher `transitionEnd` → push Verify · `goBack` 离场 → 关 `EgEdsAnimaOverlayModal`。
 */
export function CregisVerifyGate() {
  const visible = useCregisVerifyStore((state) => state.visible);
  const presentationKey = useCregisVerifyStore((state) => state.presentationKey);
  const request = useCregisVerifyStore((state) => state.request);
  const dismiss = useCregisVerifyStore((state) => state.dismiss);
  const verifyScreenOptions = useEgVerifyStackScreenOptions();
  const navigationRef = useNavigationContainerRef<CregisVerifyStackParams>();
  const pendingOutcomeRef = useRef<CregisVerifyPopOutcome | null>(null);
  const pendingSuccessRef = useRef<(() => void) | null>(null);

  const showGate = visible && request != null;

  const exitOverlay = useCallback(() => {
    const outcome = pendingOutcomeRef.current;
    pendingOutcomeRef.current = null;
    const active = useCregisVerifyStore.getState().request;
    if (outcome?.kind === 'success' && active) {
      const { onSuccess, value: successValue } = {
        onSuccess: active.onSuccess,
        value: outcome.value,
      };
      pendingSuccessRef.current = () => onSuccess(successValue);
    }
    Keyboard.dismiss();
    dismiss();
  }, [dismiss]);

  /** 验证浮层视觉关闭后再业务收尾（吐司 / 关 Sheet 等），避免被验证页挡住 float 入场。 */
  useEffect(() => {
    if (visible) {
      return;
    }
    const runSuccess = pendingSuccessRef.current;
    if (runSuccess == null) {
      return;
    }
    pendingSuccessRef.current = null;
    let cancelled = false;
    const run = () => {
      if (!cancelled) {
        runSuccess();
      }
    };
    const idle =
      typeof globalThis.requestIdleCallback === 'function'
        ? globalThis.requestIdleCallback(run, { timeout: 480 })
        : null;
    if (idle != null) {
      return () => {
        cancelled = true;
        globalThis.cancelIdleCallback?.(idle);
      };
    }
    const timer = setTimeout(run, 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [visible]);

  const finishVerifyPage = useCallback((outcome: CregisVerifyPopOutcome) => {
    pendingOutcomeRef.current = outcome;
  }, []);

  const overlayApi = useMemo(
    () => ({ finishVerifyPage, exitOverlay }),
    [exitOverlay, finishVerifyPage],
  );

  const handleModalRequestClose = useCallback(() => {
    const state = navigationRef.getState();
    const onVerify =
      state != null && state.routes.length > 1 && state.routes[state.index]?.name === 'Verify';
    if (onVerify && navigationRef.isReady()) {
      pendingOutcomeRef.current = { kind: 'cancel' };
      useCregisVerifyStore.getState().request?.onCancel?.();
      navigationRef.goBack();
      return;
    }
    exitOverlay();
  }, [exitOverlay, navigationRef]);

  const navTheme = useMemo(
    () => ({
      ...DefaultTheme,
      colors: { ...DefaultTheme.colors, background: 'transparent' },
    }),
    [],
  );

  const verifyOverlayScreenOptions = useCallback(
    (props: Parameters<typeof verifyScreenOptions>[0]) => ({
      ...verifyScreenOptions(props),
      /** 浮层内自下推入 · 勿叠 card 压暗 + 全屏白底（对齐 Showcase `PageNavigationDemo`）。 */
      cardOverlayEnabled: false,
    }),
    [verifyScreenOptions],
  );

  return (
    <EgEdsAnimaOverlayModal
      visible={showGate}
      presentationKey={presentationKey}
      onRequestClose={handleModalRequestClose}
    >
      {showGate ? (
        <GestureHandlerRootView style={styles.fill}>
          <CregisVerifyOverlayContext.Provider value={overlayApi}>
            <NavigationIndependentTree>
              <NavigationContainer key={presentationKey} ref={navigationRef} theme={navTheme}>
                <Stack.Navigator
                  {...({ detachInactiveScreens: false } as object)}
                  screenOptions={{
                    headerShown: false,
                  }}
                >
                  <Stack.Screen name="Launcher" options={launcherScreenOptions}>
                    {() => <CregisVerifyLauncherScreen />}
                  </Stack.Screen>
                  <Stack.Screen name="Verify" options={verifyOverlayScreenOptions}>
                    {() => <CregisVerifyOverlayScreen presentationKey={presentationKey} />}
                  </Stack.Screen>
                </Stack.Navigator>
              </NavigationContainer>
            </NavigationIndependentTree>
          </CregisVerifyOverlayContext.Provider>
        </GestureHandlerRootView>
      ) : null}
    </EgEdsAnimaOverlayModal>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});