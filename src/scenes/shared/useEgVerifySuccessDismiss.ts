import { useEffect, useRef } from 'react';

import type { EgVerifyState } from '@/eds/verify';
import { CREGIS_VERIFY_SUCCESS_DISMISS_MS } from '@/scenes/shared/cregisVerifySuccessDismissMs';

/**
 * 仅在本次 `presentationKey` 进入 `success` 后，等待环 tick 播完再执行 `onDismissed`。
 */
export function useEgVerifySuccessDismiss(
  verifyState: EgVerifyState,
  presentationKey: number,
  armed: boolean,
  onDismissed: () => void,
) {
  const onDismissedRef = useRef(onDismissed);
  onDismissedRef.current = onDismissed;
  const successKeyRef = useRef<number | null>(null);

  useEffect(() => {
    if (verifyState === 'success' && armed) {
      successKeyRef.current = presentationKey;
      return;
    }
    if (verifyState !== 'success') {
      successKeyRef.current = null;
    }
  }, [armed, presentationKey, verifyState]);

  useEffect(() => {
    if (!armed || verifyState !== 'success' || successKeyRef.current !== presentationKey) {
      return;
    }
    const timer = setTimeout(() => {
      if (successKeyRef.current !== presentationKey) {
        return;
      }
      onDismissedRef.current();
    }, CREGIS_VERIFY_SUCCESS_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [armed, presentationKey, verifyState]);
}