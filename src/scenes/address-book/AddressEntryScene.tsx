import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EgDivider, EgSymbol } from '@/eds/home-ui';
import { EgInput } from '@/eds/input';
import { EgDecorButton } from '@/eds/scene-buttons';
import { useEdsTheme } from '@/hooks/useEdsTheme';
import type { HomeStackParamList } from '@/navigation/types';
import { useAddressAddFlow } from '@/scenes/address-book/addressAddFlow';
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
  const [alias, setAlias] = useState('');
  const [address, setAddress] = useState('');
  const [index] = useState(() => useAddressAddFlow.getState().drafts.length + 1);
  const title = `#${index}`;
  const hint = t('home.addressAliasLength');
  const placeholder = t('profile.identityPhonePlaceholder');
  const saveLabel = t('home.quickServiceSave');
  const canSave = alias.trim().length > 0 && alias.trim().length <= ALIAS_MAX && address.trim().length > 0;
  const buttonHeight = edsPx(spacing['button-lg']);
  const dockBottom = Math.max(insets.bottom, edsPx(spacing['spacing-5']));
  const scanLabel = t('home.whitelistFilterAddress');
  const scanIcon = useMemo(
    () =>
      ({
        trailing: (
          <EgSymbol
            name="eds-scan-code"
            mode={mode}
            size="sm"
            strokeColorToken="text-base-tertiary"
            accessibilityLabel={scanLabel}
          />
        ),
      }) as object,
    [mode, scanLabel],
  );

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
          <EgInput
            {...scanIcon}
            mode={mode}
            value={address}
            placeholder={placeholder}
            accessibilityLabel={t('home.whitelistFilterAddress')}
            onChangeText={setAddress}
          />
        </View>
      </View>
    </SceneScaffold>
  );
}
