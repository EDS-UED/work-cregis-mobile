import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AmlAutoRulesScene } from '@/scenes/aml/AmlAutoRulesScene';
import { AmlQueryRecordsScene } from '@/scenes/aml/AmlQueryRecordsScene';
import type { AmlSection } from '@/scenes/aml/AmlSectionSwitch';

/** 查询记录 / 自动规则同页切换，避免 Stack replace 滑入。 */
export function AmlTabWorkspace({ initialSection }: { initialSection: AmlSection }) {
  const [section, setSection] = useState<AmlSection>(initialSection);

  return (
    <View style={styles.root}>
      <View
        style={[styles.pane, section !== 'records' ? styles.hidden : null]}
        pointerEvents={section === 'records' ? 'auto' : 'none'}
      >
        <AmlQueryRecordsScene
          active={section === 'records'}
          section={section}
          onSectionChange={setSection}
        />
      </View>
      <View
        style={[styles.pane, section !== 'rules' ? styles.hidden : null]}
        pointerEvents={section === 'rules' ? 'auto' : 'none'}
      >
        <AmlAutoRulesScene
          active={section === 'rules'}
          section={section}
          onSectionChange={setSection}
        />
      </View>
    </View>
  );
}

export function AmlQueryRecordsRouteScene() {
  return <AmlTabWorkspace initialSection="records" />;
}

export function AmlAutoRulesRouteScene() {
  return <AmlTabWorkspace initialSection="rules" />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  pane: {
    ...StyleSheet.absoluteFill,
  },
  hidden: {
    display: 'none',
  },
});
