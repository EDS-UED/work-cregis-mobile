import { useLayoutEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { StackActions, useNavigation, type NavigationProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EgDivider, EgSymbol } from '@/eds/home-ui';
import { EgTag } from '@/eds/tag';
import { shouldUseEgNavBarNativeStack } from '@/eds/nav-bar';
import { egNavBarNativeStackClearHeaderItems } from '@/navigation/screenOptions/egNavBarNativeStackClearHeaderItems';
import { EgDecorButton, EgOptionButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { useAddressAddFlow } from '@/scenes/address-book/addressAddFlow';
import { AddressMfaSheet } from '@/scenes/address-book/AddressMfaSheet';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx } from '@/utils/edsTheme';

function shortenAddress(address: string): string {
  if (address.length <= 12) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}

export function AddressBatchScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<StackNavigationProp<HomeStackParamList>>();
  const { mode, spacing, colors } = useEdsTheme();
  const insets = useSafeAreaInsets();
  const nativeNavBar = shouldUseEgNavBarNativeStack();
  const list = useAddressAddFlow((state) => state.list);
  const token = useAddressAddFlow((state) => state.token);
  const drafts = useAddressAddFlow((state) => state.drafts);
  const removeDraft = useAddressAddFlow((state) => state.removeDraft);
  const confirm = useAddressAddFlow((state) => state.confirm);
  const cancel = useAddressAddFlow((state) => state.cancel);
  const title = t(list === 'blacklist' ? 'home.blacklist' : 'home.whitelist');
  const addLabel = t('home.add');
  const cancelLabel = t('profile.identityExitCancel');
  const saveLabel = t('home.quickServiceSave');
  const buttonHeight = edsPx(spacing['button-lg']);
  const dockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const iconPx = edsPx(spacing['symbol-md']);

  const leave = (commit: boolean) => {
    if (commit) confirm();
    else cancel();
    navigation.dispatch(StackActions.popTo('Whitelist', undefined, { merge: true }));
  };

  const [mfaVisible, setMfaVisible] = useState(false);

  useLayoutEffect(() => {
    if (!nativeNavBar) return;
    navigation.setOptions({
      headerBackVisible: false,
      ...egNavBarNativeStackClearHeaderItems({ clearLeft: true }),
    } as Parameters<NavigationProp<HomeStackParamList>['setOptions']>[0]);
  }, [nativeNavBar, navigation]);

  return (
    <>
      <SceneScaffold
        title={title}
        showNavBack={false}
        showNavTitle
        customHeaderTitle={() => (
          <View style={{ alignItems: 'center' }}>
            <SceneText variant="bodyMediumStrong">{title}</SceneText>
            {token ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: edsPx(spacing['spacing-1']),
                }}
              >
                {token.cryptoSymbol ? (
                  <EgSymbol
                    name={token.cryptoSymbol}
                    mode={mode}
                    displayPx={iconPx}
                    accessibilityLabel={token.symbol}
                  />
                ) : null}
                <SceneText variant="footnote">{token.subtitle}</SceneText>
              </View>
            ) : null}
          </View>
        )}
        contentPaddingBottom={
          buttonHeight * 2 + edsPx(spacing['spacing-3']) + edsPx(spacing['spacing-5'])
        }
        fixedBottomChrome={
          <View
            pointerEvents="box-none"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              gap: edsPx(spacing['spacing-3']),
              paddingHorizontal: edsPx(spacing['spacing-7']),
              paddingBottom: dockBottom,
            }}
          >
            <EgDecorButton
              label={saveLabel}
              mode={mode}
              size="lg"
              figmaType="primary"
              disabled={drafts.length === 0}
              accessibilityLabel={saveLabel}
              onPress={() => setMfaVisible(true)}
              style={{ alignSelf: 'stretch' }}
              testID="address-batch-save"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={cancelLabel}
              onPress={() => leave(false)}
              style={{ alignSelf: 'center' }}
            >
              <SceneText
                variant="bodyMediumStrong"
                style={{ color: String(colors['text-base-secondary']) }}
              >
                {cancelLabel}
              </SceneText>
            </Pressable>
          </View>
        }
      >
        <View style={{ gap: edsPx(spacing['spacing-3']) }}>
          {drafts.map((draft, index) => (
            <View
              key={draft.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                alignSelf: 'stretch',
                minWidth: 0,
                gap: edsPx(spacing['spacing-2']),
              }}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('home.whitelistDelete')}
                onPress={() => removeDraft(draft.id)}
              >
                <EgSymbol
                  name="eds-disable-fill"
                  mode={mode}
                  displayPx={edsPx(spacing['spacing-6'])}
                  fillTone="primary"
                  strokeColorToken="status-danger"
                  accessibilityLabel=""
                />
              </Pressable>
              <SceneText variant="bodySemibold">{`#${index + 1}`}</SceneText>
              <EgTag
                family="system"
                variant="stroke-subtle"
                size="sm"
                rowAlign
                mode={mode}
                label={`(${draft.alias})`}
                accessibilityLabel={draft.alias}
              />
              <SceneText variant="bodySmall" numberOfLines={1} style={{ flex: 1, minWidth: 0 }}>
                {shortenAddress(draft.address)}
              </SceneText>
            </View>
          ))}
          {drafts.length === 0 ? null : <EgDivider variant="module" mode={mode} />}
          <View
            style={{
              alignSelf: 'stretch',
              borderWidth: edsPx(spacing['stroke-sm']),
              borderColor: String(colors['stroke-color-brand']),
              borderRadius: edsPx(spacing['radius-full']),
            }}
          >
            <EgOptionButton
              {...({
                icon: (
                  <EgSymbol
                    name="eds-add"
                    mode={mode}
                    size="sm"
                    strokeColorToken="text-brand"
                    accessibilityLabel=""
                  />
                ),
              } as object)}
              label={addLabel}
              mode={mode}
              size="md"
              figmaType="tertiary"
              labelStyle="brand"
              accessibilityLabel={addLabel}
              onPress={() => navigation.push('AddressEntry')}
              style={{ alignSelf: 'stretch' }}
            />
          </View>
        </View>
      </SceneScaffold>
      <AddressMfaSheet
        visible={mfaVisible}
        onClose={() => setMfaVisible(false)}
        onVerified={() => leave(true)}
      />
    </>
  );
}
