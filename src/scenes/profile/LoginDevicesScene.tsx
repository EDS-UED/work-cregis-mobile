import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Pressable, View, type ImageSourcePropType } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';

import { EgDivider, EgSystemTag } from '@/eds/home-ui';
import { EG_ITEM_PAD_H, EG_ITEM_PAD_V } from '@/eds/item';
import { egNavBarScrollContentReserve } from '@/eds/nav-bar';
import { EgSymbolAction } from '@/eds/scene-buttons';
import { EgSheets } from '@/eds/sheets';
import { EgDataList, EgDataListRow } from '@/eds/data-list';
import { getDataListRowLayout } from '@/scenes/shared/dataListLayout';
import { cregisEgSheetsScrollEdgeProps } from '@/scenes/shared/cregisEgSheetsPreset';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import { LOGIN_DEVICES, type LoginDevice } from '@/scenes/profile/loginDevicesMock';
import { PersonalCenterSettingsGroup } from '@/scenes/profile/PersonalCenterSettingsGroup';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';
import { formatMobileDateTime } from '@/utils/formatMobileDateTime';

import deviceIphone from '../../../assets/devices/device-iphone.png';
import deviceImac from '../../../assets/devices/device-imac.png';
import deviceAndroid from '../../../assets/devices/device-android.png';
import deviceMac from '../../../assets/devices/device-mac.png';

const DEVICE_IMAGES: Record<string, ImageSourcePropType> = {
  iphone: deviceIphone,
  imac: deviceImac,
  xiaomi: deviceAndroid,
  mac: deviceMac,
};

/** 登录设备列表 · 点一行打开账户安全详情。 */
export function LoginDevicesScene() {
  const { t } = useTranslation();
  const { mode, spacing, colors } = useEdsTheme();
  const [selected, setSelected] = useState<LoginDevice | null>(null);
  const lastSelectedRef = useRef<LoginDevice | null>(null);
  if (selected) {
    lastSelectedRef.current = selected;
  }
  const shown = selected ?? lastSelectedRef.current;
  const [copied, setCopied] = useState(false);
  const tagGap = edsPx(spacing['spacing-1']);
  const iconSlot = edsPx(spacing['spacing-12']);
  const detailIconSlot = edsPx(spacing['spacing-20']);

  const sheetContentMarginTop = useMemo(() => {
    const sheetsChrome = egNavBarScrollContentReserve(
      0,
      edsPx(spacing['spacing-4']),
      edsPx(spacing['spacing-2']),
    );
    return edsPx(spacing['spacing-8']) - sheetsChrome;
  }, [spacing]);

  useEffect(() => {
    setCopied(false);
  }, [selected?.id]);

  const onlineTag = (
    <EgSystemTag
      mode={mode}
      size="sm"
      systemType="subtle"
      status="success"
      label={t('profile.deviceOnline')}
    />
  );

  const detailLayout = getDataListRowLayout(spacing);
  const detailRow = (label: string, value: string) => (
    <EgDataListRow
      key={label}
      mode={mode}
      layout={detailLayout}
      axis="row"
      gap={edsPx(spacing['spacing-3'])}
      accessibilityLabel={label}
    >
      <SceneText variant="bodyMediumStrong" style={{ flexShrink: 0 }}>
        {label}
      </SceneText>
      <View style={{ flex: 1, minWidth: 0, alignItems: 'flex-end' }}>
        <SceneText variant="body" style={{ textAlign: 'right' }}>
          {value}
        </SceneText>
      </View>
    </EgDataListRow>
  );

  return (
    <>
      <SceneScaffold title={t('profile.deviceLoginTitle')} showNavBack pageBackground="card">
        <PersonalCenterSettingsGroup marginBottom={0}>
          {LOGIN_DEVICES.map((device, index) => (
            <View key={device.id}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={device.name}
              onPress={() => setSelected(device)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: edsPx(spacing['spacing-4']),
                paddingHorizontal: EG_ITEM_PAD_H,
                paddingVertical: EG_ITEM_PAD_V,
              }}
            >
              <Image
                source={DEVICE_IMAGES[device.id]}
                resizeMode="contain"
                accessibilityLabel=""
                style={{ width: iconSlot, height: iconSlot }}
              />
              <View style={{ flex: 1, minWidth: 0, gap: edsPx(spacing['spacing-05']) }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: tagGap }}>
                    <SceneText variant="bodySemibold" numberOfLines={1} style={{ flexShrink: 1 }}>
                      {device.name}
                    </SceneText>
                    {device.online ? onlineTag : null}
                  </View>
                  <SceneText variant="body">{device.clientLabel}</SceneText>
                  <SceneText variant="bodySmallSecondary">
                    {`${t('profile.deviceIdLabel')} ${device.deviceId}`}
                  </SceneText>
              </View>
            </Pressable>
            {index < LOGIN_DEVICES.length - 1 ? (
              <View style={{ paddingHorizontal: EG_ITEM_PAD_H }}>
                <EgDivider variant="module" mode={mode} orientation="horizontal" />
              </View>
            ) : null}
            </View>
          ))}
        </PersonalCenterSettingsGroup>
      </SceneScaffold>
      <EgSheets
        visible={selected != null}
        onDismiss={() => setSelected(null)}
        mode={mode}
        showTitle={false}
        showLeft={false}
        showRight={false}
        dismissible
        showDragIndicator
        detents={['large']}
        initialDetent="large"
        showActions={false}
        {...cregisEgSheetsScrollEdgeProps}
        testID="login-device-detail-sheet"
      >
        {shown ? (
          <View style={{ marginTop: sheetContentMarginTop, gap: edsPx(spacing['spacing-5']) }}>
            <View style={{ alignItems: 'center', gap: edsPx(spacing['spacing-3']) }}>
              <Image
                source={DEVICE_IMAGES[shown.id]}
                resizeMode="contain"
                accessibilityLabel=""
                style={{ width: detailIconSlot, height: detailIconSlot }}
              />
              <SceneText variant="title">{shown.platform}</SceneText>
              <SceneText variant="body">{shown.clientDetail}</SceneText>
              {shown.online ? <View style={{ alignSelf: 'center' }}>{onlineTag}</View> : null}
            </View>
            <EgDivider variant="module" mode={mode} orientation="horizontal" />
            <EgDataList rowGap={edsPx(spacing['spacing-0'])}>
              {detailRow(t('profile.deviceLoginTime'), formatMobileDateTime(shown.loginAt))}
              {detailRow(t('profile.deviceLoginIp'), shown.loginIp)}
              {detailRow(t('profile.deviceClientVersion'), shown.clientVersion)}
              {detailRow(t('profile.deviceSystemVersion'), shown.systemVersion)}
              <EgDataListRow
                mode={mode}
                layout={detailLayout}
                axis="row"
                gap={edsPx(spacing['spacing-3'])}
                accessibilityLabel={t('profile.deviceSerial')}
              >
                <SceneText variant="bodyMediumStrong" style={{ flexShrink: 0 }}>
                  {t('profile.deviceSerial')}
                </SceneText>
                <View
                  style={{
                    flex: 1,
                    minWidth: 0,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: edsPx(spacing['spacing-2']),
                  }}
                >
                  <SceneText variant="body">{shown.deviceId}</SceneText>
                  {copied ? (
                    <SceneText variant="bodySmall" style={{ color: String(colors['status-success']) }}>
                      {t('profile.deviceCopied')}
                    </SceneText>
                  ) : null}
                  <EgSymbolAction
                    mode={mode}
                    size="sm"
                    tone="plain"
                    icon={copied ? 'eds-tick' : 'eds-copy'}
                    accessibilityLabel={copied ? t('profile.deviceCopied') : t('profile.googleAuthCopy')}
                    onPress={() => {
                      void Clipboard.setStringAsync(shown.deviceId)
                        .then(() => setCopied(true))
                        .catch(() => undefined);
                    }}
                  />
                </View>
              </EgDataListRow>
            </EgDataList>
          </View>
        ) : null}
      </EgSheets>
    </>
  );
}
