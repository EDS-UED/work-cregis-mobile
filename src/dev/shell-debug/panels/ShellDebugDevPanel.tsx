import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { copyDevInspectText } from '@/dev/shell-debug/inspect/copyDevInspectText';
import { useShellDebugSheetItemOuterMarginStyle } from '@/dev/shell-debug/panels/shellDebugSheetItemOuterMargin';
import { useShellDebugDevInspectStore } from '@/dev/shell-debug/useShellDebugDevInspectStore';
import { useShellDebugToolStore } from '@/dev/shell-debug/useShellDebugToolStore';
import { EgItem, EgItemGroup } from '@/eds/item';
import { EgDecorButton } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

const COPY_FEEDBACK_MS = 1000;

const PROPERTY_LABEL_KEY = {
  ancestor: 'shellDebug.ancestor',
  size: 'shellDebug.size',
  position: 'shellDebug.position',
  motion: 'shellDebug.motion',
  host: 'shellDebug.host',
} as const;

const SECTION_TITLE_KEY = {
  layout: 'shellDebug.layout',
  style: 'shellDebug.style',
  typography: 'shellDebug.typography',
  css: 'shellDebug.css',
} as const;

/** Dev · Pin 后的 RN 参数面板（属性 / 用法 / 布局 / 样式 / 字体排版）。 */
export function ShellDebugDevPanel() {
  const { t } = useTranslation();
  const { mode, spacing, colors } = useEdsTheme();
  const contentStyle = useShellDebugSheetItemOuterMarginStyle();
  const visible = useShellDebugToolStore((state) => state.activePanel === 'dev');
  const closeInspectPanel = useShellDebugDevInspectStore((state) => state.closeInspectPanel);
  const pinnedInfo = useShellDebugDevInspectStore((state) => state.pinnedInfo);
  const selectHierarchyIndex = useShellDebugDevInspectStore((state) => state.selectHierarchyIndex);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedKey) {
      return;
    }
    const timer = setTimeout(() => setCopiedKey(null), COPY_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [copiedKey]);

  const onCopy = useCallback(async (text: string, key: string) => {
    const ok = await copyDevInspectText(text);
    if (ok) {
      setCopiedKey(key);
    }
  }, []);

  return (
    <EgSheets
      visible={visible && pinnedInfo != null}
      onDismiss={closeInspectPanel}
      mode={mode}
      detents={['medium', 'large']}
      initialDetent="medium"
      title={pinnedInfo?.label ?? t('shellDebug.devTitle')}
      showTitle
      showRight
      dismissible
      showActions={false}
      {...cregisEgSheetsScrollEdgeProps}
      contentStyle={contentStyle}
      testID="shell-debug-dev-panel"
    >
      {pinnedInfo ? (
        <View style={[styles.stack, { gap: edsPx(spacing['spacing-4']) }]}>
          <EgDecorButton
            label={copiedKey === 'bundle' ? t('shellDebug.copied') : t('shellDebug.copyAll')}
            mode={mode}
            size="lg"
            figmaType="primary"
            style={styles.button}
            onPress={() => {
              void onCopy(pinnedInfo.copyBundle, 'bundle');
            }}
            testID="shell-debug-dev-copy-all"
          />

          <View style={{ gap: edsPx(spacing['spacing-2']) }}>
            <SceneText variant="footnote" style={{ color: String(colors['text-base-secondary']) }}>
              {t('shellDebug.properties')}
            </SceneText>
            <EgItemGroup mode={mode} testID="shell-debug-dev-properties">
              {pinnedInfo.properties.map((item, index) => {
                const labelKey =
                  item.label in PROPERTY_LABEL_KEY
                    ? PROPERTY_LABEL_KEY[item.label as keyof typeof PROPERTY_LABEL_KEY]
                    : null;
                const label = labelKey ? t(labelKey) : item.label;
                const value =
                  item.label === 'motion' && item.value === 'none'
                    ? t('shellDebug.motionNone')
                    : item.value;
                return (
                <EgItem
                  key={`property-${item.label}-${index}`}
                  mode={mode}
                  label={label}
                  value={copiedKey === `property-${item.label}` ? t('shellDebug.copied') : value}
                  labelWeight="medium"
                  padSize="sm"
                  trailingEnabled
                  trailingDisplay="icon"
                  showChevron={false}
                  showDivider={index !== pinnedInfo.properties.length - 1}
                  showPressFeedback
                  onPress={() => {
                    void onCopy(item.copyLine, `property-${item.label}`);
                  }}
                  testID={`shell-debug-dev-prop-${item.label}`}
                  accessibilityLabel={`${label} ${value}`}
                />
                );
              })}
            </EgItemGroup>
          </View>

          <View style={{ gap: edsPx(spacing['spacing-2']) }}>
            <SceneText variant="footnote" style={{ color: String(colors['text-base-secondary']) }}>
              {t('shellDebug.usage')}
            </SceneText>
            <EgItemGroup mode={mode} testID="shell-debug-dev-usage">
              {pinnedInfo.usageSnippet.split('\n').map((line, index, lines) => (
                <EgItem
                  key={`usage-${index}`}
                  mode={mode}
                  label={line}
                  labelWeight="medium"
                  padSize="sm"
                  trailingDisplay="icon"
                  showChevron={false}
                  showDivider={index !== lines.length - 1}
                  showPressFeedback
                  onPress={() => {
                    void onCopy(line, `usage-${index}`);
                  }}
                  testID={`shell-debug-dev-usage-${index}`}
                  accessibilityLabel={line}
                />
              ))}
            </EgItemGroup>
          </View>

          {pinnedInfo.codeSections.map((section) => (
            <View key={`section-${section.title}`} style={{ gap: edsPx(spacing['spacing-2']) }}>
              <SceneText variant="footnote" style={{ color: String(colors['text-base-secondary']) }}>
                {t(SECTION_TITLE_KEY[section.id])}
              </SceneText>
              <EgItemGroup mode={mode} testID={`shell-debug-dev-section-${section.language}-${section.title}`}>
                {section.content.split('\n').map((line, index, lines) => (
                  <EgItem
                    key={`${section.title}-${index}`}
                    mode={mode}
                    label={line}
                    labelWeight="medium"
                    padSize="sm"
                    trailingDisplay="icon"
                    showChevron={false}
                    showDivider={index !== lines.length - 1}
                    showPressFeedback
                    onPress={() => {
                      void onCopy(line, `${section.title}-${index}`);
                    }}
                    testID={`shell-debug-dev-code-${section.title}-${index}`}
                    accessibilityLabel={line}
                  />
                ))}
              </EgItemGroup>
            </View>
          ))}

          {pinnedInfo.hierarchy.length > 1 ? (
            <View style={{ gap: edsPx(spacing['spacing-2']) }}>
              <SceneText variant="footnote" style={{ color: String(colors['text-base-secondary']) }}>
                {t('shellDebug.hierarchy')}
              </SceneText>
              <EgItemGroup mode={mode} testID="shell-debug-dev-hierarchy">
                {[...pinnedInfo.hierarchy].reverse().map((item, index, items) => (
                  <EgItem
                    key={`hierarchy-${item.index}`}
                    mode={mode}
                    label={item.name}
                    labelWeight="medium"
                    padSize="sm"
                    trailingDisplay="icon"
                    showChevron={false}
                    showDivider={index !== items.length - 1}
                    focused={item.index === pinnedInfo.selectedIndex}
                    showPressFeedback
                    onPress={() => {
                      void selectHierarchyIndex(item.index);
                    }}
                    testID={`shell-debug-dev-hierarchy-${item.index}`}
                    accessibilityLabel={item.name}
                  />
                ))}
              </EgItemGroup>
            </View>
          ) : null}
        </View>
      ) : null}
    </EgSheets>
  );
}

const styles = StyleSheet.create({
  stack: {
    width: '100%',
    alignSelf: 'stretch',
  },
  button: {
    alignSelf: 'stretch',
    width: '100%',
  },
});
