import type { ReactNode } from 'react';
import { View } from 'react-native';

import {
  EG_DATA_LIST_SUB_TEXT_MAX_LINES,
  EgDataListPrimaryRow,
  EgDataListRow,
  EgDataListSubText,
} from '@/eds/data-list';
import { EgSymbol } from '@/eds/home-ui';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import {
  messagesDataListMediaGap,
  messagesDataListRowLayout,
} from '@/scenes/messages/messagesDataListLayout';
import { LIST_ROW_CHEVRON_STROKE_TOKEN } from '@/scenes/shared/listDisclosureChevron';
import { SceneText } from '@/scenes/shared/SceneText';

type MessagesDataListRowProps = {
  accessibilityLabel: string;
  primary: string;
  timeLabel?: string;
  subSegmentA?: string;
  subSegmentB?: string;
  boldSubA?: boolean;
  /** 富文本副文案（交易发送/接收等）· 优先于 `subSegment*`。 */
  subtitleNode?: ReactNode;
  lead?: ReactNode;
  showDisclosure?: boolean;
  onPress?: () => void;
};

/** 通知 · Showcase 同源 DL 行（`EgDataListPrimaryRow` + 副文本 + 可选行尾披露）。 */
export function MessagesDataListRow({
  accessibilityLabel,
  primary,
  timeLabel,
  subSegmentA,
  subSegmentB,
  boldSubA,
  subtitleNode,
  lead,
  showDisclosure = false,
  onPress,
}: MessagesDataListRowProps) {
  const { mode, spacing } = useEdsTheme();
  const layout = messagesDataListRowLayout(spacing);
  const mediaGap = messagesDataListMediaGap(spacing);
  const hasLead = lead != null;
  const showSub =
    subtitleNode != null ||
    subSegmentA != null ||
    (subSegmentB != null && subSegmentB.length > 0);
  const interactive = onPress != null;

  return (
    <EgDataListRow
      mode={mode}
      axis={hasLead ? 'row' : 'column'}
      gap={hasLead ? mediaGap : undefined}
      layout={layout}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      interactive={interactive}
    >
      {lead}
      <View
        style={{
          flex: 1,
          minWidth: 0,
          flexDirection: 'row',
          alignItems: 'stretch',
        }}
      >
        <View style={{ flex: 1, minWidth: 0, gap: layout.titleSubGap }}>
          <EgDataListPrimaryRow
            mode={mode}
            trailing={
              timeLabel ? (
                <SceneText variant="bodySmallTertiary" numberOfLines={1}>
                  {timeLabel}
                </SceneText>
              ) : undefined
            }
          >
            {primary}
          </EgDataListPrimaryRow>
          {subtitleNode}
          {!subtitleNode && showSub ? (
            <EgDataListSubText
              mode={mode}
              segmentA={subSegmentA ?? ''}
              segmentB={subSegmentB ?? ''}
              boldSegmentA={boldSubA === true}
              numberOfLines={EG_DATA_LIST_SUB_TEXT_MAX_LINES}
              ellipsizeMode="tail"
            />
          ) : null}
        </View>
        {showDisclosure ? (
          <View
            style={{
              flexShrink: 0,
              alignSelf: 'stretch',
              justifyContent: 'center',
              marginLeft: layout.contentSlotGap,
            }}
          >
            <EgSymbol
              name="eds-arrow-right-mini-ios"
              mode={mode}
              size="sm"
              strokeColorToken={LIST_ROW_CHEVRON_STROKE_TOKEN}
              accessibilityLabel=""
            />
          </View>
        ) : null}
      </View>
    </EgDataListRow>
  );
}