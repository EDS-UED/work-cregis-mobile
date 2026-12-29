import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { codegenNativeCommands, Dimensions, Keyboard, Platform, type View } from 'react-native';

import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  EG_INPUT_CONTROL_BAR_HEIGHT,
  EG_INPUT_CONTROL_KEYBOARD_GAP,
} from '@/shims/eds-mobile-input';
import { egSheetsContentTopInset } from '@/shims/eds-mobile-sheets';
import { edsPx } from '@/utils/edsTheme';

export type EgSheetsFieldNode = ComponentRef<typeof View>;

type ScrollHost = NonNullable<EgSheetsFieldNode['parentElement']>;

const scrollCommands = codegenNativeCommands<{
  scrollTo: (ref: ScrollHost, x: number, y: number, animated: boolean) => void;
}>({ supportedCommands: ['scrollTo'] });

/** iOS 键盘高度已含附加条；Android 附加条浮在键盘上方。 */
const DETACHED_CONTROL_HEIGHT =
  Platform.OS === 'android' ? EG_INPUT_CONTROL_BAR_HEIGHT + EG_INPUT_CONTROL_KEYBOARD_GAP : 0;

function findScrollHost(node: EgSheetsFieldNode): ScrollHost | null {
  let current = node.parentElement;
  while (current) {
    if (current.tagName === 'RN:ScrollView') {
      return current;
    }
    current = current.parentElement;
  }
  return null;
}

/**
 * `EgSheets` 内容区不避让键盘：键盘弹出时在内容底部补出键盘高度，
 * 并把聚焦的输入框滚到键盘上方，留出间距。
 */
export function useEgSheetsKeyboardAvoidance(active: boolean) {
  const { spacing } = useEdsTheme();
  const [keyboard, setKeyboard] = useState<{ top: number; height: number } | null>(null);
  const [focusTick, setFocusTick] = useState(0);
  const focusedRef = useRef<EgSheetsFieldNode | null>(null);
  const hostRef = useRef<ScrollHost | null>(null);
  const gap = edsPx(spacing['spacing-6']);

  useEffect(() => {
    if (!active) {
      setKeyboard(null);
      focusedRef.current = null;
      return;
    }
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillChangeFrame' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, (event) => {
      const { screenY, height } = event.endCoordinates;
      if (height <= 0 || screenY >= Dimensions.get('window').height) {
        return;
      }
      const top = screenY - DETACHED_CONTROL_HEIGHT;
      const inset = height + DETACHED_CONTROL_HEIGHT;
      setKeyboard((current) =>
        current?.top === top && current.height === inset ? current : { top, height: inset },
      );
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboard(null);
      if (hostRef.current) {
        scrollCommands.scrollTo(hostRef.current, 0, 0, true);
      }
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [active]);

  const onFieldFocus = useCallback((node: EgSheetsFieldNode | null) => {
    focusedRef.current = node;
    setFocusTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    const node = focusedRef.current;
    if (!active || keyboard == null || node == null) {
      return;
    }
    const host = findScrollHost(node);
    if (!host) {
      return;
    }
    hostRef.current = host;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        const field = node.getBoundingClientRect();
        const viewport = host.getBoundingClientRect();
        const offset = host.scrollTop;
        const overflow = field.bottom + gap - keyboard.top;
        const underflow = viewport.top + egSheetsContentTopInset() - field.top;
        if (overflow > 0) {
          scrollCommands.scrollTo(host, 0, offset + overflow, true);
        } else if (underflow > 0 && offset > 0) {
          scrollCommands.scrollTo(host, 0, Math.max(0, offset - underflow), true);
        }
      });
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [active, focusTick, gap, keyboard]);

  return { keyboardInset: keyboard?.height ?? 0, onFieldFocus };
}
