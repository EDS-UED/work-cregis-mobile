import { useTranslation } from 'react-i18next';

import { EgButtonGlass } from '@/eds/button-glass';
import { useEdsTheme } from '@/hooks/useEdsTheme';

/** 查询记录顶栏筛选 · 圆形玻璃，与返回按钮同档。 */
export function AmlRiskNavListButton({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const { mode } = useEdsTheme();

  return (
    <EgButtonGlass
      kind="icon"
      icon="eds-filter"
      iconCount={1}
      size="md"
      mode={mode}
      onPress={onPress}
      accessibilityLabel={t('home.amlFilterTitle')}
      testID="aml-query-filter"
    />
  );
}
