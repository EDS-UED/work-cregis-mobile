import { useCallback } from 'react';

import { useEgSheets } from '@/shims/eds-mobile-sheets-context';

/** `EgSheets` 内的输入框进入输入态时，所在 Sheet 升到 large 档。 */
export function useEgSheetsInputFocus(onFocus?: () => void): () => void {
  const { expand, hosted } = useEgSheets();
  return useCallback(() => {
    if (hosted) {
      expand();
    }
    onFocus?.();
  }, [expand, hosted, onFocus]);
}
