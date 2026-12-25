import { createContext, useContext } from 'react';

export type CregisVerifyPopOutcome =
  | { kind: 'cancel' }
  | { kind: 'success'; value: string };

type CregisVerifyOverlayApi = {
  /** 记下本次 pop 意图，再 `navigation.goBack()`；Launcher 回到栈顶后 `onVerifyPopped`。 */
  finishVerifyPage: (outcome: CregisVerifyPopOutcome) => void;
  /** 仅关浮层（栈已空或系统强关）。 */
  exitOverlay: () => void;
};

export const CregisVerifyOverlayContext = createContext<CregisVerifyOverlayApi | null>(null);

export function useCregisVerifyOverlay(): CregisVerifyOverlayApi {
  const api = useContext(CregisVerifyOverlayContext);
  if (api == null) {
    throw new Error('useCregisVerifyOverlay must render inside CregisVerifyGate');
  }
  return api;
}