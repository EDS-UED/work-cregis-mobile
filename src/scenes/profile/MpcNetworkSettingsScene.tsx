import { useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { EgReddot } from '@/eds/feedback';
import { EgSystemTag } from '@/eds/home-ui';
import { EgItem } from '@/eds/item';
import { EgRadio } from '@/eds/toggle';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { PersonalCenterSettingsGroup } from '@/scenes/profile/PersonalCenterSettingsGroup';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { mpcNetworkLabel } from '@/utils/mpcNetworkLabel';
import { EDS_MOTION_OPACITY, edsPx } from '@/utils/edsTheme';

type NodeTone = 'success' | 'warning' | 'muted';

type MpcNode = {
  id: string;
  latency: string;
  tone: NodeTone;
  selectable: boolean;
  preferred?: boolean;
  unavailable?: boolean;
};

const MPC_NODES: readonly MpcNode[] = [
  { id: 'default', latency: '152ms', tone: 'success', selectable: true },
  { id: 'asia-east', latency: '143ms', tone: 'success', selectable: true, preferred: true },
  { id: 'middle-east', latency: '--', tone: 'warning', selectable: true },
  { id: 'unavailable', latency: '', tone: 'muted', selectable: false, unavailable: true },
];

const TONE_COLOR = {
  success: 'status-success',
  warning: 'status-warning',
  muted: 'text-base-quaternary',
} as const;

/** MPC 网络设置 · 自动选择开启时节点列表不可点。 */
export function MpcNetworkSettingsScene() {
  const { t } = useTranslation();
  const { mode, spacing, colors } = useEdsTheme();
  const [autoSelect, setAutoSelect] = useState(true);
  const [selectedId, setSelectedId] = useState('asia-east');

  return (
    <SceneScaffold title={t('profile.mpcNetworkSettings')} showNavBack pageBackground="card">
      <PersonalCenterSettingsGroup>
        <EgItem
          mode={mode}
          label={t('profile.mpcAutoSelect')}
          subLabel={t('profile.mpcAutoSelectHint')}
          trailingDisplay="switch"
          switchValue={autoSelect}
          onSwitchValueChange={setAutoSelect}
          showDivider={false}
          accessibilityLabel={t('profile.mpcAutoSelect')}
        />
      </PersonalCenterSettingsGroup>

      <PersonalCenterSettingsGroup sectionTitle={t('profile.mpcNodeList')}>
        <View pointerEvents={autoSelect ? 'none' : 'auto'}>
          {MPC_NODES.map((node, index) => {
            const selected = selectedId === node.id;
            const rowDisabled = autoSelect || !node.selectable;
            const toneColor = TONE_COLOR[node.tone];
            const name = mpcNetworkLabel(node.id, t);
            return (
              <View
                key={node.id}
                style={{
                  opacity: rowDisabled ? EDS_MOTION_OPACITY.subtle : EDS_MOTION_OPACITY.visible,
                }}
              >
                <EgItem
                  mode={mode}
                  label={name}
                  subLabel={node.unavailable ? t('profile.mpcNoNetwork') : node.latency}
                  trailingDisplay="custom"
                  trailing={
                    <View
                      pointerEvents="none"
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: edsPx(spacing['spacing-2']),
                      }}
                    >
                      {node.preferred ? (
                        <EgSystemTag
                          mode={mode}
                          size="sm"
                          systemType="subtle"
                          status="success"
                          label={t('profile.mpcAutoPreferred')}
                        />
                      ) : null}
                      {node.unavailable ? (
                        <EgSystemTag
                          mode={mode}
                          size="sm"
                          systemType="subtle"
                          status="invalid"
                          label={t('profile.mpcUnavailable')}
                        />
                      ) : null}
                      <EgReddot
                        mode={mode}
                        accessibilityLabel=""
                        style={{ backgroundColor: String(colors[toneColor]) }}
                      />
                      <EgRadio
                        mode={mode}
                        size="md"
                        checked={selected}
                        disabled={rowDisabled}
                        accessibilityLabel={name}
                      />
                    </View>
                  }
                  showDivider={index < MPC_NODES.length - 1}
                  showPressFeedback={!rowDisabled}
                  onPress={rowDisabled ? undefined : () => setSelectedId(node.id)}
                  accessibilityLabel={name}
                />
              </View>
            );
          })}
        </View>
      </PersonalCenterSettingsGroup>
    </SceneScaffold>
  );
}
