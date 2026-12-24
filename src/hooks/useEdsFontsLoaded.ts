import { useEffect, useState } from 'react';

/** dist 内 require 字体 ttf，与 EDS `fonts-native.js` 同源。 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const edsFontAssets = require('@eds/internal/dist/tokens/js/fonts-native.js')
  .default as Record<string, number>;

/** 业务 UI 仅 EDSText 四档；不阻塞加载 IBM Plex Mono。 */
const edsSansFontAssets = {
  'EDSText-Regular': edsFontAssets['EDSText-Regular'],
  'EDSText-Medium': edsFontAssets['EDSText-Medium'],
  'EDSText-SemiBold': edsFontAssets['EDSText-SemiBold'],
  'EDSText-Bold': edsFontAssets['EDSText-Bold'],
};

export function useEdsFontsLoaded() {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const font = await import('expo-font');
        if (typeof font.loadAsync !== 'function') {
          throw new Error('expo-font unavailable');
        }
        await font.loadAsync(edsSansFontAssets);
        if (active) setLoaded(true);
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught : new Error(String(caught)));
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return { loaded, error };
}
