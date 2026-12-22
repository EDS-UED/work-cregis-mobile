import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cregisNavigateHome, cregisPopHomeMain } from '@/navigation/cregisNavigationRef';
import { HomeTodoConfirmSheet } from '@/scenes/home/HomeTodoConfirmSheet';
import { useCregisVerifyStore } from '@/store/useCregisVerifyStore';
import { useHomeMultiSignStore, useHomeStore, type HomeMultiSignOverlay } from '@/store';

/** 多签栈页上的确认弹窗挂在根层，避免页内 `EgSheets` 无法呈现。 */
export function CregisMultiSignOverlayHost() {
  const { t } = useTranslation();
  const overlay = useHomeMultiSignStore((state) => state.overlay);
  const setOverlay = useHomeMultiSignStore((state) => state.setOverlay);
  const clearSession = useHomeMultiSignStore((state) => state.clearSession);
  const retrySigning = useHomeMultiSignStore((state) => state.retrySigning);
  const verifyVisible = useCregisVerifyStore((state) => state.visible);
  const [presented, setPresented] = useState<HomeMultiSignOverlay>(null);

  useEffect(() => {
    if (!overlay || verifyVisible) {
      setPresented(null);
      return;
    }
    const timer = setTimeout(() => setPresented(overlay), 280);
    return () => clearTimeout(timer);
  }, [overlay, verifyVisible]);

  const dismiss = useCallback(() => {
    setOverlay(null);
  }, [setOverlay]);

  const leaveHome = useCallback(() => {
    clearSession();
    cregisPopHomeMain();
  }, [clearSession]);

  return (
    <>
      <HomeTodoConfirmSheet
        visible={presented === 'cancel'}
        title={t('home.multiSignCancelTitle')}
        body={t('home.multiSignCancelBody')}
        cancelLabel={t('common.close')}
        onConfirm={leaveHome}
        onDismiss={dismiss}
        confirmTestID="multi-sign-cancel-confirm"
      />
      <HomeTodoConfirmSheet
        visible={presented === 'fail'}
        title={t('home.multiSignFailTitle')}
        body={t('home.multiSignFailBody')}
        hideCancel
        onConfirm={leaveHome}
        onDismiss={dismiss}
        confirmTestID="multi-sign-fail-confirm"
      />
      <HomeTodoConfirmSheet
        visible={presented === 'network'}
        title={t('home.multiSignNetworkTitle')}
        body={t('home.multiSignNetworkBody')}
        confirmLabel={t('home.todoConfirmOk')}
        extraConfirmLabel={t('home.multiSignPickNode')}
        hideCancel
        onConfirm={retrySigning}
        onExtraConfirm={() => {
          setOverlay(null);
          cregisNavigateHome('MpcNetworkSettings');
        }}
        onDismiss={dismiss}
        confirmTestID="multi-sign-network-confirm"
      />
      <HomeTodoConfirmSheet
        visible={presented === 'shard'}
        title={t('home.todoShardTitle')}
        body={t('home.todoShardBody')}
        confirmLabel={t('home.todoShardImport')}
        onConfirm={() => {
          useHomeStore.getState().setWalletShardImported(true);
          setOverlay(null);
        }}
        onDismiss={dismiss}
        confirmTestID="multi-sign-shard-import"
      />
    </>
  );
}
