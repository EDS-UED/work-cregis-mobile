import type { CregisTabBarItemKey, CregisTabBarLabelLocale } from '@/eds/cregis-tab-bar';
import type { TabRouteName } from '@/types/app';

/** App `i18n.language` / `LocaleCode` → DS `cregisTabBarLabel` locale。 */
export function appLocaleToCregisTabBarLabelLocale(language: string): CregisTabBarLabelLocale {
  if (language === 'zh-TW' || language.startsWith('zh-Hant')) {
    return 'zh-Hant';
  }
  if (language === 'en-US' || language.startsWith('en')) {
    return 'en';
  }
  return 'zh-Hans';
}

const TAB_ROUTE_LABEL_KEY: Record<TabRouteName, CregisTabBarItemKey> = {
  Home: 'home',
  Wallet: 'wallet',
  Collaboration: 'collaboration',
  TransactionRecords: 'transaction-records',
};

export function cregisTabBarLabelKeyForRoute(routeName: string): CregisTabBarItemKey | undefined {
  return TAB_ROUTE_LABEL_KEY[routeName as TabRouteName];
}