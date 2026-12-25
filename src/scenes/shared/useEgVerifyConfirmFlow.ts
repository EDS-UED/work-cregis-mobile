import { useCallback, useEffect, useRef, useState } from 'react';

import { VERIFY_RING_VERIFYING_DWELL_MS } from '@/eds/animations';
import { EG_VERIFY_PASSWORD_ATTEMPTS_BEFORE_LOCK, type EgVerifyState } from '@/eds/verify';
import { isCregisMockTradePassword } from '@/scenes/shared/cregisTradePasswordVerify';

type UseEgVerifyConfirmFlowOptions = {
  /** 缺省：非空即通过（业务可接真接口）。 */
  validate?: (value: string) => boolean;
};

/**
 * `EgVerify` 确认流 — `idle` → 点确定 → `verifying` → dwell → `success` / `error` / `locked`。
 * 失败次数与锁定逻辑对齐 Showcase `verify-demo`。
 */
export function useEgVerifyConfirmFlow({ validate }: UseEgVerifyConfirmFlowOptions = {}) {
  const [verifyState, setVerifyState] = useState<EgVerifyState>('idle');
  const [failureCount, setFailureCount] = useState(0);
  const dwellTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (dwellTimer.current != null) {
        clearTimeout(dwellTimer.current);
      }
    },
    [],
  );

  const resetVerifyState = useCallback(() => {
    setVerifyState('idle');
    setFailureCount(0);
  }, []);

  const handleConfirm = useCallback(
    (text: string) => {
      if (dwellTimer.current != null) {
        clearTimeout(dwellTimer.current);
      }
      setVerifyState('verifying');
      const ok = validate ? validate(text) : isCregisMockTradePassword(text);
      dwellTimer.current = setTimeout(() => {
        if (ok) {
          setFailureCount(0);
          setVerifyState('success');
        } else {
          setFailureCount((prev) => {
            const nextFailures = prev + 1;
            if (nextFailures >= EG_VERIFY_PASSWORD_ATTEMPTS_BEFORE_LOCK) {
              setVerifyState('locked');
            } else {
              setVerifyState('error');
            }
            return nextFailures;
          });
        }
        dwellTimer.current = null;
      }, VERIFY_RING_VERIFYING_DWELL_MS);
    },
    [validate],
  );

  return { verifyState, failureCount, handleConfirm, resetVerifyState };
}