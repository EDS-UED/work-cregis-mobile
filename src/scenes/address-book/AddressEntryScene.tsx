import { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EgDivider, EgSymbol } from '@/eds/home-ui';
import { EgInput } from '@/eds/input';
import { EgDecorButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { useAddressAddFlow } from '@/scenes/address-book/addressAddFlow';
import { addressLooksValid } from '@/scenes/address-book/addressEdit';
import { SceneScaffold } from '@/scenes/shared/SceneScaffold';
import { SceneText } from '@/scenes/shared/SceneText';
import { edsPx, edsSceneContentInset } from '@/utils/edsTheme';

const ALIAS_MAX = 20;

export function AddressEntryScene() {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const { mode, spacing, colors } = useEdsTheme();
  const inset = edsSceneContentInset(spacing);
  const insets = useSafeAreaInsets();
  const addDraft = useAddressAddFlow((state) => state.addDraft);
  const list = useAddressAddFlow((state) => state.list);
  const knownAddresses = useAddressAddFlow((state) => state.knownAddresses);
  const drafts = useAddressAddFlow((state) => state.drafts);
  const token = useAddressAddFlow((state) => state.token);
  const [alias, setAlias] = useState('');
  const [address, setAddress] = useState('');
  /** 刚清掉的原文。输入框可能在失焦时把这段字写回来。 */
  const clearedAddressRef = useRef<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      const scanned = useAddressAddFlow.getState().takeScannedAddress();
      if (scanned) setAddress(scanned);
    }, []),
  );
  const [index] = useState(() => useAddressAddFlow.getState().drafts.length + 1);
  const title = `#${index}`;
  const hint = t('home.addressAliasLength');
  const placeholder = t('profile.identityPhonePlaceholder');
  const saveLabel = t('home.quickServiceSave');
  const trimmedAddress = address.trim();
  const duplicateAddress =
    trimmedAddress.length > 0 &&
    (knownAddresses.some((item) => item.trim() === trimmedAddress) ||
      drafts.some((item) => item.address.trim() === trimmedAddress));
  const duplicateLabel = t(
    list === 'blacklist' ? 'home.addressAlreadyOnBlacklist' : 'home.addressAlreadyOnWhitelist',
  );
  const invalidAddress =
    trimmedAddress.length > 0 &&
    !addressLooksValid(token?.symbol ?? '', token?.subtitle ?? '', trimmedAddress);
  const canSave =
    alias.trim().length > 0 &&
    alias.trim().length <= ALIAS_MAX &&
    trimmedAddress.length > 0 &&
    !invalidAddress &&
    !duplicateAddress;
  const buttonHeight = edsPx(spacing['button-lg']);
  const dockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const scanLabel = t('home.scan');
  const clearLabel = t('home.addressClear');
  const clearAddress = useCallback(() => {
    setAddress((current) => {
      if (current.length > 0) clearedAddressRef.current = current;
      return '';
    });
  }, []);
  const onAddressChange = useCallback((text: string) => {
    if (clearedAddressRef.current != null) {
      if (text === '' || text === clearedAddressRef.current) return;
      clearedAddressRef.current = null;
    }
    setAddress(text);
  }, []);
  const addressTrailing = useMemo(
    () =>
      ({
        trailing: (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: edsPx(spacing['spacing-3']),
            }}
          >
            {address.length > 0 ? (
              <View
                style={{
                  width: edsPx(spacing['symbol-sm']),
                  height: edsPx(spacing['symbol-sm']),
                }}
              />
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={scanLabel}
              hitSlop={{
                top: edsPx(spacing['spacing-2']),
                bottom: edsPx(spacing['spacing-2']),
                left: 0,
                right: edsPx(spacing['spacing-2']),
              }}
              onPress={() => navigation.navigate('Scan', { intent: 'address' })}
            >
              <EgSymbol
                name="eds-scan-code"
                mode={mode}
                size="sm"
                strokeColorToken="text-base-tertiary"
                accessibilityLabel={scanLabel}
              />
            </Pressable>
          </View>
        ),
      }) as object,
    [address.length, mode, navigation, scanLabel, spacing],
  );
  const clearButtonRight =
    edsPx(spacing['spacing-4']) + edsPx(spacing['symbol-sm']) + edsPx(spacing['spacing-3']);

  return (
    <SceneScaffold
      title={title}
      showNavBack
      showNavTitle={false}
      contentPaddingHorizontal={0}
      contentPaddingBottom={buttonHeight + edsPx(spacing['spacing-5'])}
      fixedBottomChrome={
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: edsPx(spacing['spacing-7']),
            paddingBottom: dockBottom,
          }}
        >
          <EgDecorButton
            label={saveLabel}
            mode={mode}
            size="lg"
            figmaType="primary"
            disabled={!canSave}
            accessibilityLabel={saveLabel}
            onPress={() => {
              addDraft(alias.trim(), address.trim());
              navigation.navigate('AddressBatch');
            }}
            style={{ alignSelf: 'stretch' }}
          />
        </View>
      }
    >
      <View style={{ gap: edsPx(spacing['spacing-5']) }}>
        <SceneText variant="headline" style={{ paddingHorizontal: inset }}>
          {title}
        </SceneText>
        <EgDivider variant="module" mode={mode} />
        <View style={{ gap: edsPx(spacing['spacing-2']), paddingHorizontal: inset }}>
          <SceneText variant="bodyMediumStrong">{t('home.whitelistFilterAlias')}</SceneText>
          <EgInput
            mode={mode}
            value={alias}
            placeholder={placeholder}
            accessibilityLabel={t('home.whitelistFilterAlias')}
            onChangeText={(value) => setAlias(value.slice(0, ALIAS_MAX))}
          />
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: edsPx(spacing['spacing-1']),
            }}
          >
            <EgSymbol
              name="eds-information-fill"
              mode={mode}
              size="sm"
              strokeColorToken="status-success"
              accessibilityLabel={hint}
            />
            <SceneText variant="bodySmall" style={{ color: String(colors['status-success']) }}>
              {hint}
            </SceneText>
          </View>
        </View>
        <View style={{ gap: edsPx(spacing['spacing-2']), paddingHorizontal: inset }}>
          <SceneText variant="bodyMediumStrong">{t('home.whitelistFilterAddress')}</SceneText>
          <View>
            <EgInput
              {...addressTrailing}
              mode={mode}
              value={address}
              placeholder={placeholder}
              showClear={false}
              onChangeText={onAddressChange}
            />
            {address.length > 0 ? (
              <Pressable
                accessible
                accessibilityRole="button"
                accessibilityLabel={clearLabel}
                testID="address-clear"
                onPressIn={clearAddress}
                onPress={clearAddress}
                style={{
                  position: 'absolute',
                  top: 0,
                  right: clearButtonRight,
                  height: edsPx(spacing['input-xl']),
                  width: edsPx(spacing['symbol-sm']) + edsPx(spacing['spacing-3']),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <EgSymbol
                  name="eds-close-circle-fill"
                  mode={mode}
                  size="sm"
                  strokeColorToken="text-base-primary"
                  accessibilityLabel={clearLabel}
                />
              </Pressable>
            ) : null}
          </View>
          {invalidAddress ? (
            <SceneText variant="bodySmall" style={{ color: String(colors['status-danger']) }}>
              {t('home.addressInputInvalid')}
            </SceneText>
          ) : duplicateAddress ? (
            <SceneText variant="bodySmall" style={{ color: String(colors['status-danger']) }}>
              {duplicateLabel}
            </SceneText>
          ) : null}
        </View>
      </View>
    </SceneScaffold>
  );
}
