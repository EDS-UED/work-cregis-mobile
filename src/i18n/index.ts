import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { enUS } from './locales/en-US';
import { zhCN } from './locales/zh-CN';
import { zhTW } from './locales/zh-TW';

/**
 * 默认界面语言：en-US（本地 Metro · EAS preview/OTA · 生产包同一 bundle，无单独 EAS 语言开关）。
 * 文案语义与补 key 流程以 zh-CN catalog 为基准（work.md §4）；en-US / zh-TW 为对照译文。
 * 缺译时回退 zh-CN，避免裸 key。
 */
void i18n.use(initReactI18next).init({
  resources: {
    'zh-CN': { translation: zhCN },
    'en-US': { translation: enUS },
    'zh-TW': { translation: zhTW },
  },
  lng: 'en-US',
  supportedLngs: ['en-US', 'zh-CN', 'zh-TW'],
  fallbackLng: 'zh-CN',
  interpolation: { escapeValue: false },
});

export default i18n;
