import { useCallback, useEffect, useRef } from 'react';

import { isShellDebugEnabled } from '@/dev/shell-debug/shellDebugEnabled';
import {
  useShellDebugQaHomeTodoStore,
  type ShellDebugQaHomeTodoTarget,
} from '@/dev/shell-debug/useShellDebugQaHomeTodoStore';
import { useShellDebugToolStore } from '@/dev/shell-debug/useShellDebugToolStore';
import { cregisNavigationRef } from '@/navigation/cregisNavigationRef';
import { buildHomeTodoInitiatorMultiSignSession } from '@/scenes/home/homeTodoMultiSignSession';
import { deferEgSheetsHandoff } from '@/scenes/shared/deferEgSheetsHandoff';
import { useHomeMultiSignStore, useHomeStore, type HomeTodoItem } from '@/store';

type HomeTodoHandoffHost = {
  detailOpen: boolean;
  closeAll: () => void;
  openDetail: (item: HomeTodoItem) => void;
  sign: (item: HomeTodoItem) => void;
  openMultiSign: (screen: 'MultiSignInitiatorWait' | 'MultiSignSigning') => void;
};

function findTodo(id: string) {
  return useHomeStore.getState().todoItems.find((entry) => entry.id === id) ?? null;
}

function isHomeMainFocused() {
  return cregisNavigationRef.isReady() && cregisNavigationRef.getCurrentRoute()?.name === 'HomeMain';
}

/** QA 面板收起后，先清掉旧浮层，再打开场景对应的页面。 */
export function useShellDebugQaHomeTodoHandoff(host: HomeTodoHandoffHost) {
  const hostRef = useRef(host);
  hostRef.current = host;
  const queuedRef = useRef<ShellDebugQaHomeTodoTarget | null>(null);
  const signAfterDetailRef = useRef<HomeTodoItem | null>(null);
  const cancelRef = useRef<(() => void) | null>(null);
  const { detailOpen } = host;

  const cancel = useCallback(() => {
    cancelRef.current?.();
    cancelRef.current = null;
  }, []);

  const flush = useCallback(() => {
    if (queuedRef.current == null || cancelRef.current != null) {
      return;
    }
    if (hostRef.current.detailOpen || !isHomeMainFocused()) {
      return;
    }
    /** QA 面板与旧浮层的原生 Modal 卸载落定后再呈现落点。 */
    cancelRef.current = deferEgSheetsHandoff(() => {
      cancelRef.current = null;
      const target = queuedRef.current;
      const current = hostRef.current;
      if (target == null || current.detailOpen || !isHomeMainFocused()) {
        return;
      }
      if (useShellDebugToolStore.getState().activePanel != null) {
        return;
      }
      queuedRef.current = null;
      if (target.kind === 'list') {
        return;
      }
      if (target.kind === 'invite') {
        useShellDebugQaHomeTodoStore.getState().setPendingInviteOpen(true);
        return;
      }
      const item = findTodo(target.todoId);
      if (!item) {
        return;
      }
      if (target.kind === 'multi-sign-wait' || target.kind === 'multi-sign-signing') {
        useHomeMultiSignStore
          .getState()
          .startInitiatorSession(buildHomeTodoInitiatorMultiSignSession(item));
        current.openMultiSign(
          target.kind === 'multi-sign-wait' ? 'MultiSignInitiatorWait' : 'MultiSignSigning',
        );
        return;
      }
      signAfterDetailRef.current = target.kind === 'sign' ? item : null;
      current.openDetail(item);
    });
  }, []);

  useEffect(() => {
    if (!isShellDebugEnabled()) {
      return;
    }
    const consume = () => {
      const qa = useShellDebugQaHomeTodoStore.getState();
      if (useShellDebugToolStore.getState().activePanel != null) {
        return;
      }
      if (qa.pendingTarget != null) {
        cancel();
        queuedRef.current = qa.pendingTarget;
        signAfterDetailRef.current = null;
        qa.setPendingTarget(null);
        hostRef.current.closeAll();
        if (hostRef.current.detailOpen) {
          return;
        }
      }
      flush();
    };
    const unsubscribeQa = useShellDebugQaHomeTodoStore.subscribe(consume);
    const unsubscribeTool = useShellDebugToolStore.subscribe(consume);
    const unsubscribeNav = cregisNavigationRef.addListener('state', flush);
    consume();
    return () => {
      unsubscribeQa();
      unsubscribeTool();
      unsubscribeNav();
      cancel();
    };
  }, [cancel, flush]);

  useEffect(() => {
    if (detailOpen) {
      return;
    }
    if (signAfterDetailRef.current != null) {
      signAfterDetailRef.current = null;
      cancel();
    }
    flush();
  }, [cancel, detailOpen, flush]);

  const onDetailContentLayout = useCallback(() => {
    const item = signAfterDetailRef.current;
    if (item == null || cancelRef.current != null) {
      return;
    }
    cancelRef.current = deferEgSheetsHandoff(() => {
      cancelRef.current = null;
      if (signAfterDetailRef.current !== item) {
        return;
      }
      signAfterDetailRef.current = null;
      hostRef.current.sign(item);
    });
  }, []);

  return { onDetailContentLayout };
}
