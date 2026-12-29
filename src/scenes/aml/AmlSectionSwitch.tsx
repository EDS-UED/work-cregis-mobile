import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgSearch } from '@/eds/search';
import { EgToggle } from '@/eds/tab-block';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { edsPx } from '@/utils/edsTheme';

export type AmlSection = 'records' | 'rules';

/** 查询记录 / 自动规则 · 胶囊切换，同页即时换内容，返回仍回到进入前的页面。 */
export function AmlSectionSwitch({
  selected,
  onSelect,
}: {
  selected: AmlSection;
  onSelect: (section: AmlSection) => void;
}) {
  const { t } = useTranslation();
  const { mode } = useEdsTheme();

  return (
    <EgToggle
      key={selected}
      mode={mode}
      items={[
        { id: 'records', label: t('home.amlQueryRecords') },
        { id: 'rules', label: t('home.amlAutoRulesTab') },
      ]}
      selectedId={selected}
      parentContentInset={0}
      swipeToSwitch={false}
      style={{ flexGrow: 0 }}
      accessibilityLabel={t(selected === 'records' ? 'home.amlQueryRecords' : 'home.amlAutoRulesTab')}
      testID="aml-section-switch"
      onSelect={(id) => {
        if (id === selected) return;
        if (id === 'records' || id === 'rules') {
          onSelect(id);
        }
      }}
    />
  );
}

/** 两页共用的顶栏：分段与搜索同一位置，由 SceneScaffold 钉住。 */
export function AmlPinnedChrome({
  selected,
  onSelectSection,
  query,
  onChangeQuery,
  placeholder,
  searchTestID,
}: {
  selected: AmlSection;
  onSelectSection: (section: AmlSection) => void;
  query: string;
  onChangeQuery: (value: string) => void;
  placeholder: string;
  searchTestID: string;
}) {
  const { mode, spacing } = useEdsTheme();

  return (
    <View style={{ gap: edsPx(spacing['spacing-3']) }}>
      <AmlSectionSwitch selected={selected} onSelect={onSelectSection} />
      <EgSearch
        mode={mode}
        value={query}
        onChangeText={onChangeQuery}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        testID={searchTestID}
        style={{ marginTop: 0, marginBottom: 0, marginRight: 0 }}
      />
    </View>
  );
}
