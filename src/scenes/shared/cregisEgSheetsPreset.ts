import type { EgSheetsProps } from '@/eds/sheets';

/**
 * eds-mobile Showcase `sheetsCustomizeDefaults.scrollEdgeEffect`（业务 Sheet 根层 1:1）。
 * @see eds-mobile/apps/showcase/src/data/components/sheetsCustomizeModel.ts
 */
export const cregisEgSheetsScrollEdgeProps = {
  scrollEdgeEffect: 'soft',
} as const satisfies Pick<EgSheetsProps, 'scrollEdgeEffect'>;