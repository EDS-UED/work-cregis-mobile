import { useTranslation } from 'react-i18next';

import { useShellDebugSheetItemOuterMarginStyle } from '@/dev/shell-debug/panels/shellDebugSheetItemOuterMargin';
import { useShellDebugToolStore } from '@/dev/shell-debug/useShellDebugToolStore';
import { EgSheets } from '@/eds/sheets';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { PersonalCenterSettingsGroup } from '@/scenes/profile/PersonalCenterSettingsGroup';
import { PersonalCenterSettingsRow } from '@/scenes/profile/PersonalCenterSettingsRow';
import { PERSONAL_CENTER_ITEM_ICONS } from '@/scenes/profile/personalCenterItemIcons';
import { useAppStore } from '@/store';
import type { LocaleCode, ThemePreference } from '@/types/app';

const LOCALE_LABEL_KEY: Record<LocaleCode, `profile.${string}`> = {
  'zh-CN': 'profile.localeValueZhCN',
  'en-US': 'profile.localeValueEnUS',
  'zh-TW': 'profile.localeValueZhTW',
};

const THEME_LABEL_KEY: Record<ThemePreference, `profile.${string}`> = {
  system: 'profile.themeValueSystem',
  light: 'profile.themeValueLight',
  dark: 'profile.themeValueDark',
};

/** Model · 主题 / 语言（与个人中心同款行，仅 Shell 入口）。 */
export function ShellDebugModelPanel() {
  const { t } = useTranslation();
  const { mode } = useEdsTheme();
  const contentStyle = useShellDebugSheetItemOuterMarginStyle();
  const visible = useShellDebugToolStore((state) => state.activePanel === 'model');
  const closePanel = useShellDebugToolStore((state) => state.closePanel);
  const locale = useAppStore((state) => state.locale);
  const themePreference = useAppStore((state) => state.themePreference);
  const setLocale = useAppStore((state) => state.setLocale);
  const setThemePreference = useAppStore((state) => state.setThemePreference);

  if (!visible) {
    return null;
  }

  return (
    <EgSheets
      visible
      onDismiss={closePanel}
      mode={mode}
      detents={['medium', 'large']}
      initialDetent="medium"
      title="Model"
      showTitle
      showRight
      dismissible
      showActions={false}
      {...cregisEgSheetsScrollEdgeProps}
      contentStyle={contentStyle}
    >
      <PersonalCenterSettingsGroup marginBottom={0}>
        <PersonalCenterSettingsRow
          testID="shell-debug-model-theme"
          iconName={PERSONAL_CENTER_ITEM_ICONS.appearance}
          label={t('profile.appearance')}
          value={t(THEME_LABEL_KEY[themePreference])}
          trailingDisplay="menu"
          menuItems={[
            { id: 'system', label: t('profile.themeValueSystem') },
            { id: 'light', label: t('profile.themeValueLight') },
            { id: 'dark', label: t('profile.themeValueDark') },
          ]}
          selectedMenuId={themePreference}
          onMenuSelect={(id) => setThemePreference(id as ThemePreference)}
        />
        <PersonalCenterSettingsRow
          testID="shell-debug-model-locale"
          iconName={PERSONAL_CENTER_ITEM_ICONS.language}
          label={t('profile.language')}
          value={t(LOCALE_LABEL_KEY[locale])}
          trailingDisplay="menu"
          menuItems={[
            { id: 'en-US', label: t('profile.localeValueEnUS') },
            { id: 'zh-CN', label: t('profile.localeValueZhCN') },
            { id: 'zh-TW', label: t('profile.localeValueZhTW') },
          ]}
          selectedMenuId={locale}
          onMenuSelect={(id) => setLocale(id as LocaleCode)}
          showDivider={false}
        />
      </PersonalCenterSettingsGroup>
    </EgSheets>
  );
}