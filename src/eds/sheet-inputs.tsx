import {
  createRef,
  memo,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  Dimensions,
  Keyboard,
  Platform,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useEgSheetsInputFocus } from '@/hooks/useEgSheetsInputFocus';
import type { EgSheetsFieldNode } from '@/hooks/useEgSheetsKeyboardAvoidance';
import { EgComboTextInput as EdsComboTextInput } from '@/shims/eds-mobile-combo-input';
import {
  EgInput as EdsInput,
  EgInputCode as EdsInputCode,
  EgInputControl,
  EgInputControlAccessoryMount,
  EgInputControlScope,
  EgTextarea as EdsTextarea,
  lockEgFieldFocusForDismiss,
  scheduleEgFieldFocus,
  type EgFieldInputRef,
} from '@/shims/eds-mobile-input';
import { EgSearch as EdsSearch } from '@/shims/eds-mobile-search';

/** 业务输入框入口 · 位于 `EgSheets` 内时，聚焦即把 Sheet 升到 large 档。 */
export function EgInput({ shape = 'square', ...props }: ComponentProps<typeof EdsInput>) {
  const onFocus = useEgSheetsInputFocus(props.onFocus);
  return <EdsInput {...props} shape={shape} onFocus={onFocus} />;
}

export function EgTextarea(props: ComponentProps<typeof EdsTextarea>) {
  const onFocus = useEgSheetsInputFocus(props.onFocus);
  return <EdsTextarea {...props} onFocus={onFocus} />;
}

export function EgInputCode(props: ComponentProps<typeof EdsInputCode>) {
  const onFocus = useEgSheetsInputFocus(props.onFocus);
  return <EdsInputCode {...props} onFocus={onFocus} />;
}

export function EgSearch(props: ComponentProps<typeof EdsSearch>) {
  const onFocus = useEgSheetsInputFocus(props.onFocus);
  return <EdsSearch {...props} onFocus={onFocus} />;
}

export function EgComboTextInput({ leading, main, ...props }: ComponentProps<typeof EdsComboTextInput>) {
  const onLeadingFocus = useEgSheetsInputFocus(leading?.onFocus);
  const onMainFocus = useEgSheetsInputFocus(main?.onFocus);
  return (
    <EdsComboTextInput
      {...props}
      leading={leading ? { ...leading, onFocus: onLeadingFocus } : undefined}
      main={{ ...main, onFocus: onMainFocus }}
    />
  );
}

type ThemeMode = ComponentProps<typeof EgInputControl>['mode'];
type FieldRef = RefObject<EgFieldInputRef | null>;

const SETTLE_POLL_MS = 50;
const SETTLE_STABLE_MS = 100;
const SETTLE_TIMEOUT_MS = 3000;
/** `EgInputControlAccessory` 挂载后 80ms 会再绑一次，须等它绑完再聚焦。 */
const ACCESSORY_BIND_MS = 160;
const FOCUS_RETRY_MS = 600;
const FOCUS_MAX_ATTEMPTS = 4;

/** Sheet 入场动画落定（位置稳定且缩放回到 1）后为 `true`。 */
function useSheetSettled(
  nodeRef: RefObject<EgSheetsFieldNode | null>,
  layoutWidth: RefObject<number>,
) {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const startedAt = Date.now();
    let last: { x: number; y: number; width: number } | null = null;
    let stableSince = 0;
    const timer = setInterval(() => {
      const now = Date.now();
      const rect = nodeRef.current?.getBoundingClientRect();
      const screenHeight = Dimensions.get('window').height;
      const ready =
        rect != null &&
        rect.width > 0 &&
        rect.top >= 0 &&
        rect.top < screenHeight &&
        Math.abs(rect.width - layoutWidth.current) < 1;
      if (!ready || rect == null) {
        last = null;
      } else if (
        last &&
        Math.abs(last.x - rect.x) < 0.5 &&
        Math.abs(last.y - rect.y) < 0.5 &&
        Math.abs(last.width - rect.width) < 0.5
      ) {
        if (now - stableSince >= SETTLE_STABLE_MS) {
          clearInterval(timer);
          setSettled(true);
          return;
        }
      } else {
        last = { x: rect.x, y: rect.y, width: rect.width };
        stableSince = now;
      }
      if (now - startedAt >= SETTLE_TIMEOUT_MS) {
        clearInterval(timer);
        setSettled(true);
      }
    }, SETTLE_POLL_MS);
    return () => clearInterval(timer);
  }, [layoutWidth, nodeRef]);
  return settled;
}

const SheetInputAccessory = memo(function SheetInputAccessory({
  nativeID,
  index,
  refs,
  mode,
  testID,
}: {
  nativeID: string;
  index: number;
  refs: readonly FieldRef[];
  mode: ThemeMode;
  testID: string;
}) {
  return (
    <EgInputControlAccessoryMount
      nativeID={nativeID}
      parked={false}
      contentKey={`${mode}-${index}-${refs.length}`}
      onHoldFocus={() => scheduleEgFieldFocus(refs[index]!)}
    >
      <EgInputControl
        docked
        mode={mode}
        previousDisabled={index === 0}
        nextDisabled={index === refs.length - 1}
        onPressPrevious={() => refs[index - 1] && scheduleEgFieldFocus(refs[index - 1]!)}
        onPressNext={() => refs[index + 1] && scheduleEgFieldFocus(refs[index + 1]!)}
        onPressDone={() => {
          lockEgFieldFocusForDismiss();
          Keyboard.dismiss();
        }}
        testID={testID}
      />
    </EgInputControlAccessoryMount>
  );
});

export type EgSheetInputBinding = {
  inputRef: FieldRef;
  inputControl?: false;
  inputAccessoryViewID?: string;
};

/**
 * `EgSheets` 内的一组输入框：键盘附加条可上下切换，入场落定后可自动聚焦首个输入框。
 * iOS 附加条只在进入窗口时绑定输入框，所以等 Sheet 落定后再挂。
 */
export function EgSheetInputGroup<K extends string>({
  fields,
  mode,
  active = true,
  autoFocus = false,
  style,
  testID,
  children,
}: {
  fields: readonly K[];
  mode: ThemeMode;
  active?: boolean;
  autoFocus?: boolean;
  style?: StyleProp<ViewStyle>;
  testID: string;
  children: (field: K, binding: EgSheetInputBinding) => ReactNode;
}) {
  const groupId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const nodeRef = useRef<EgSheetsFieldNode>(null);
  const layoutWidth = useRef(0);
  const settled = useSheetSettled(nodeRef, layoutWidth);
  const ios = Platform.OS === 'ios';

  const fieldKey = fields.join('|');
  const refs = useMemo(
    () => fieldKey.split('|').map(() => createRef<EgFieldInputRef>()),
    [fieldKey],
  );
  const bindings = useMemo(
    () =>
      refs.map<EgSheetInputBinding>((inputRef, index) =>
        ios
          ? {
              inputRef,
              inputControl: false,
              inputAccessoryViewID: `${testID}-${groupId}-${index}`,
            }
          : { inputRef },
      ),
    [groupId, ios, refs, testID],
  );

  const autoFocusRef = useRef(autoFocus);
  autoFocusRef.current = autoFocus;
  useEffect(() => {
    if (!active || !settled || !autoFocusRef.current) {
      return;
    }
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout>;
    const shown = Keyboard.addListener('keyboardDidShow', () => clearTimeout(timer));
    const tryFocus = () => {
      if (attempts >= FOCUS_MAX_ATTEMPTS || Keyboard.isVisible()) {
        return;
      }
      const field = refs[0]?.current;
      if (attempts === 0) {
        if (!autoFocusRef.current) {
          return;
        }
      } else {
        if (TextInput.State.currentlyFocusedInput() != null) {
          return;
        }
        field?.blur?.();
      }
      field?.focus();
      attempts += 1;
      timer = setTimeout(tryFocus, FOCUS_RETRY_MS);
    };
    timer = setTimeout(tryFocus, ACCESSORY_BIND_MS);
    return () => {
      clearTimeout(timer);
      shown.remove();
    };
  }, [active, refs, settled]);

  const body = (
    <View
      ref={nodeRef}
      collapsable={false}
      style={style}
      onLayout={(event) => {
        layoutWidth.current = event.nativeEvent.layout.width;
      }}
    >
      {fields.map((field, index) => children(field, bindings[index]!))}
      {ios && settled
        ? bindings.map((binding, index) => (
            <SheetInputAccessory
              key={binding.inputAccessoryViewID}
              nativeID={binding.inputAccessoryViewID!}
              index={index}
              refs={refs}
              mode={mode}
              testID={testID}
            />
          ))
        : null}
    </View>
  );

  if (ios) {
    return body;
  }
  return (
    <EgInputControlScope mode={mode} testID={testID}>
      {body}
    </EgInputControlScope>
  );
}
