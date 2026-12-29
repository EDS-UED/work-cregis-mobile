import { createCregisPageStackNavigator } from '@/navigation/createCregisPageStackNavigator';

import type { ComponentType } from 'react';
import { HomeMainScreen } from '@/scenes/home/HomeMainScreen';
import { MessagesCategoryScene } from '@/scenes/messages/MessagesCategoryScene';
import { useAssetDistributionScreenOptions } from '@/scenes/home/useAssetDistributionScreenOptions';
import { useAnnouncementDetailScreenOptions } from '@/scenes/messages/useAnnouncementDetailScreenOptions';
import { useMessagesCategoryScreenOptions } from '@/scenes/messages/useMessagesCategoryScreenOptions';
import { useMessagesScreenOptions } from '@/scenes/messages/useMessagesScreenOptions';
import { useAboutScreenOptions } from '@/scenes/profile/useAboutScreenOptions';
import {
  useAccountEmailScreenOptions,
  useResetAccountEmailScreenOptions,
} from '@/scenes/profile/useAccountEmailScreenOptions';
import { useGoogleAuthenticatorScreenOptions } from '@/scenes/profile/useGoogleAuthenticatorScreenOptions';
import { useGoogleAuthenticatorPasswordScreenOptions } from '@/scenes/profile/useGoogleAuthenticatorPasswordScreenOptions';
import { useIdentityVerificationScreenOptions } from '@/scenes/profile/useIdentityVerificationScreenOptions';
import { useLoginDevicesScreenOptions } from '@/scenes/profile/useLoginDevicesScreenOptions';
import { useMpcNetworkSettingsScreenOptions } from '@/scenes/profile/useMpcNetworkSettingsScreenOptions';
import { usePersonalCenterScreenOptions } from '@/scenes/profile/usePersonalCenterScreenOptions';
import { useProfileEditScreenOptions } from '@/scenes/profile/useProfileEditScreenOptions';
import { useSetTransactionPasswordScreenOptions } from '@/scenes/profile/useSetTransactionPasswordScreenOptions';
import { useAddressBookScreenOptions } from '@/scenes/address-book/useAddressBookScreenOptions';
import { useAddressTokenSelectScreenOptions } from '@/scenes/address-book/useAddressTokenSelectScreenOptions';
import {
  useAddressBatchScreenOptions,
  useAddressEntryScreenOptions,
} from '@/scenes/address-book/useAddressDraftScreenOptions';
import { useAmlAutoRulesScreenOptions } from '@/scenes/aml/useAmlAutoRulesScreenOptions';
import { useAmlManualQueryScreenOptions } from '@/scenes/aml/useAmlManualQueryScreenOptions';
import { useAmlQueryRecordsScreenOptions } from '@/scenes/aml/useAmlQueryRecordsScreenOptions';
import { useBlacklistScreenOptions } from '@/scenes/aml/useBlacklistScreenOptions';
import { useScanScreenOptions } from '@/scenes/scan/useScanScreenOptions';
import { useTeamCenterDetailScreenOptions } from '@/scenes/team/useTeamCenterDetailScreenOptions';
import { useTeamCenterScreenOptions } from '@/scenes/team/useTeamCenterScreenOptions';
import { cregisTabRootScreenOptions } from '@/navigation/screenOptions/cregisTabContentWaveScreenOptions';
import { edsPageStackNavigatorExtraProps } from '@/navigation/screenOptions/edsPageStackNavigatorConfig';
import { useCregisStackScreenOptions } from '@/navigation/screenOptions/useCregisStackScreenOptions';
import type { HomeStackParamList } from '@/navigation/types';

const Stack = createCregisPageStackNavigator<HomeStackParamList>();

let personalCenterScreen: ComponentType<object> | null = null;
let profileEditScreen: ComponentType<object> | null = null;
let identityVerificationScreen: ComponentType<object> | null = null;
let accountEmailScreen: ComponentType<object> | null = null;
let resetAccountEmailScreen: ComponentType<object> | null = null;
let googleAuthenticatorScreen: ComponentType<object> | null = null;
let googleAuthenticatorPasswordScreen: ComponentType<object> | null = null;
let setTransactionPasswordScreen: ComponentType<object> | null = null;
let loginDevicesScreen: ComponentType<object> | null = null;
let mpcNetworkSettingsScreen: ComponentType<object> | null = null;
let aboutScreen: ComponentType<object> | null = null;
let teamCenterScreen: ComponentType<object> | null = null;
let teamCenterDetailScreen: ComponentType<object> | null = null;
let messagesHubScreen: ComponentType<object> | null = null;
let scanScreen: ComponentType<object> | null = null;
let amlAutoRulesScreen: ComponentType<object> | null = null;
let amlQueryRecordsScreen: ComponentType<object> | null = null;
let amlManualQueryScreen: ComponentType<object> | null = null;
let addressBookScreen: ComponentType<object> | null = null;
let addressTokenSelectScreen: ComponentType<object> | null = null;
let addressEntryScreen: ComponentType<object> | null = null;
let addressBatchScreen: ComponentType<object> | null = null;
let blacklistScreen: ComponentType<object> | null = null;
let assetDistributionScreen: ComponentType<object> | null = null;
let announcementDetailScreen: ComponentType<object> | null = null;

function PersonalCenterRoute(props: object) {
  if (!personalCenterScreen) {
    personalCenterScreen = require('@/scenes/profile/PersonalCenterScene')
      .PersonalCenterScene as ComponentType<object>;
  }
  const Screen = personalCenterScreen;
  return <Screen {...props} />;
}

function ProfileEditRoute(props: object) {
  if (!profileEditScreen) {
    profileEditScreen = require('@/scenes/profile/ProfileEditScene')
      .ProfileEditScene as ComponentType<object>;
  }
  const Screen = profileEditScreen;
  return <Screen {...props} />;
}

function IdentityVerificationRoute(props: object) {
  if (!identityVerificationScreen) {
    identityVerificationScreen = require('@/scenes/profile/IdentityVerificationScene')
      .IdentityVerificationScene as ComponentType<object>;
  }
  const Screen = identityVerificationScreen;
  return <Screen {...props} />;
}

function AccountEmailRoute(props: object) {
  if (!accountEmailScreen) {
    accountEmailScreen = require('@/scenes/profile/AccountEmailScene')
      .AccountEmailScene as ComponentType<object>;
  }
  const Screen = accountEmailScreen;
  return <Screen {...props} />;
}

function ResetAccountEmailRoute(props: object) {
  if (!resetAccountEmailScreen) {
    resetAccountEmailScreen = require('@/scenes/profile/ResetAccountEmailScene')
      .ResetAccountEmailScene as ComponentType<object>;
  }
  const Screen = resetAccountEmailScreen;
  return <Screen {...props} />;
}

function GoogleAuthenticatorRoute(props: object) {
  if (!googleAuthenticatorScreen) {
    googleAuthenticatorScreen = require('@/scenes/profile/GoogleAuthenticatorScene')
      .GoogleAuthenticatorScene as ComponentType<object>;
  }
  const Screen = googleAuthenticatorScreen;
  return <Screen {...props} />;
}

function GoogleAuthenticatorPasswordRoute(props: object) {
  if (!googleAuthenticatorPasswordScreen) {
    googleAuthenticatorPasswordScreen = require('@/scenes/profile/GoogleAuthenticatorPasswordScene')
      .GoogleAuthenticatorPasswordScene as ComponentType<object>;
  }
  const Screen = googleAuthenticatorPasswordScreen;
  return <Screen {...props} />;
}

function SetTransactionPasswordRoute(props: object) {
  if (!setTransactionPasswordScreen) {
    setTransactionPasswordScreen = require('@/scenes/profile/SetTransactionPasswordScene')
      .SetTransactionPasswordScene as ComponentType<object>;
  }
  const Screen = setTransactionPasswordScreen;
  return <Screen {...props} />;
}

function LoginDevicesRoute(props: object) {
  if (!loginDevicesScreen) {
    loginDevicesScreen = require('@/scenes/profile/LoginDevicesScene')
      .LoginDevicesScene as ComponentType<object>;
  }
  const Screen = loginDevicesScreen;
  return <Screen {...props} />;
}

function MpcNetworkSettingsRoute(props: object) {
  if (!mpcNetworkSettingsScreen) {
    mpcNetworkSettingsScreen = require('@/scenes/profile/MpcNetworkSettingsScene')
      .MpcNetworkSettingsScene as ComponentType<object>;
  }
  const Screen = mpcNetworkSettingsScreen;
  return <Screen {...props} />;
}

function AboutRoute(props: object) {
  if (!aboutScreen) {
    aboutScreen = require('@/scenes/profile/AboutScene').AboutScene as ComponentType<object>;
  }
  const Screen = aboutScreen;
  return <Screen {...props} />;
}

function TeamCenterDetailRoute(props: object) {
  if (!teamCenterDetailScreen) {
    teamCenterDetailScreen = require('@/scenes/team/TeamCenterDetailScene')
      .TeamCenterDetailScene as ComponentType<object>;
  }
  const Screen = teamCenterDetailScreen;
  return <Screen {...props} />;
}

function TeamCenterRoute(props: object) {
  if (!teamCenterScreen) {
    teamCenterScreen = require('@/scenes/team/TeamCenterScene')
      .TeamCenterScene as ComponentType<object>;
  }
  const Screen = teamCenterScreen;
  return <Screen {...props} />;
}

function MessagesHubRoute(props: object) {
  if (!messagesHubScreen) {
    messagesHubScreen = require('@/scenes/messages/MessagesHubScene')
      .MessagesHubScene as ComponentType<object>;
  }
  const Screen = messagesHubScreen;
  return <Screen {...props} />;
}

function AssetDistributionRoute(props: object) {
  if (!assetDistributionScreen) {
    assetDistributionScreen = require('@/scenes/home/AssetDistributionScene')
      .AssetDistributionScene as ComponentType<object>;
  }
  const Screen = assetDistributionScreen;
  return <Screen {...props} />;
}

function AnnouncementDetailRoute(props: object) {
  if (!announcementDetailScreen) {
    announcementDetailScreen = require('@/scenes/messages/AnnouncementDetailScene')
      .AnnouncementDetailScene as ComponentType<object>;
  }
  const Screen = announcementDetailScreen;
  return <Screen {...props} />;
}

function AmlAutoRulesRoute(props: object) {
  if (!amlAutoRulesScreen) {
    amlAutoRulesScreen = require('@/scenes/aml/AmlTabWorkspace')
      .AmlAutoRulesRouteScene as ComponentType<object>;
  }
  const Screen = amlAutoRulesScreen;
  return <Screen {...props} />;
}

function AmlQueryRecordsRoute(props: object) {
  if (!amlQueryRecordsScreen) {
    amlQueryRecordsScreen = require('@/scenes/aml/AmlTabWorkspace')
      .AmlQueryRecordsRouteScene as ComponentType<object>;
  }
  const Screen = amlQueryRecordsScreen;
  return <Screen {...props} />;
}

function AmlManualQueryRoute(props: object) {
  if (!amlManualQueryScreen) {
    amlManualQueryScreen = require('@/scenes/aml/AmlManualQueryScene')
      .AmlManualQueryScene as ComponentType<object>;
  }
  const Screen = amlManualQueryScreen;
  return <Screen {...props} />;
}

function AddressBookRoute(props: object) {
  if (!addressBookScreen) {
    addressBookScreen = require('@/scenes/address-book/AddressBookScene')
      .AddressBookScene as ComponentType<object>;
  }
  const Screen = addressBookScreen;
  return <Screen {...props} />;
}

function AddressTokenSelectRoute(props: object) {
  if (!addressTokenSelectScreen) {
    addressTokenSelectScreen = require('@/scenes/address-book/AddressTokenSelectScene')
      .AddressTokenSelectScene as ComponentType<object>;
  }
  const Screen = addressTokenSelectScreen;
  return <Screen {...props} />;
}

function AddressEntryRoute(props: object) {
  if (!addressEntryScreen) {
    addressEntryScreen = require('@/scenes/address-book/AddressEntryScene')
      .AddressEntryScene as ComponentType<object>;
  }
  const Screen = addressEntryScreen;
  return <Screen {...props} />;
}

function AddressBatchRoute(props: object) {
  if (!addressBatchScreen) {
    addressBatchScreen = require('@/scenes/address-book/AddressBatchScene')
      .AddressBatchScene as ComponentType<object>;
  }
  const Screen = addressBatchScreen;
  return <Screen {...props} />;
}

function BlacklistRoute(props: object) {
  if (!blacklistScreen) {
    blacklistScreen = require('@/scenes/aml/BlacklistScene').BlacklistScene as ComponentType<object>;
  }
  const Screen = blacklistScreen;
  return <Screen {...props} />;
}

function ScanRoute(props: object) {
  if (!scanScreen) {
    scanScreen = require('@/scenes/scan/ScanScene').ScanScene as ComponentType<object>;
  }
  const Screen = scanScreen;
  return <Screen {...props} />;
}

export function HomeStackNavigator() {
  const personalCenterOptions = usePersonalCenterScreenOptions();
  const profileEditOptions = useProfileEditScreenOptions();
  const identityVerificationOptions = useIdentityVerificationScreenOptions();
  const accountEmailOptions = useAccountEmailScreenOptions();
  const resetAccountEmailOptions = useResetAccountEmailScreenOptions();
  const googleAuthenticatorOptions = useGoogleAuthenticatorScreenOptions();
  const googleAuthenticatorPasswordOptions = useGoogleAuthenticatorPasswordScreenOptions();
  const setTransactionPasswordOptions = useSetTransactionPasswordScreenOptions();
  const loginDevicesOptions = useLoginDevicesScreenOptions();
  const mpcNetworkSettingsOptions = useMpcNetworkSettingsScreenOptions();
  const aboutOptions = useAboutScreenOptions();
  const teamCenterOptions = useTeamCenterScreenOptions();
  const teamCenterDetailOptions = useTeamCenterDetailScreenOptions();
  const messagesOptions = useMessagesScreenOptions();
  const messagesCategoryOptions = useMessagesCategoryScreenOptions();
  const scanOptions = useScanScreenOptions();
  const amlAutoRulesOptions = useAmlAutoRulesScreenOptions();
  const amlQueryRecordsOptions = useAmlQueryRecordsScreenOptions();
  const amlManualQueryOptions = useAmlManualQueryScreenOptions();
  const addressBookOptions = useAddressBookScreenOptions();
  const addressTokenSelectOptions = useAddressTokenSelectScreenOptions();
  const addressEntryOptions = useAddressEntryScreenOptions();
  const addressBatchOptions = useAddressBatchScreenOptions();
  const blacklistOptions = useBlacklistScreenOptions();
  const assetDistributionOptions = useAssetDistributionScreenOptions();
  const announcementDetailOptions = useAnnouncementDetailScreenOptions();
  const screenOptions = useCregisStackScreenOptions();

  return (
    <Stack.Navigator
      {...edsPageStackNavigatorExtraProps()}
      screenOptions={screenOptions}
    >
      <Stack.Screen
        name="HomeMain"
        component={HomeMainScreen}
        options={cregisTabRootScreenOptions}
      />
      <Stack.Screen
        name="AssetDistribution"
        component={AssetDistributionRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...assetDistributionOptions,
        })}
      />
      <Stack.Screen
        name="PersonalCenter"
        component={PersonalCenterRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...personalCenterOptions,
        })}
      />
      <Stack.Screen
        name="ProfileEdit"
        component={ProfileEditRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...profileEditOptions,
        })}
      />
      <Stack.Screen
        name="IdentityVerification"
        component={IdentityVerificationRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...identityVerificationOptions,
        })}
      />
      <Stack.Screen
        name="AccountEmail"
        component={AccountEmailRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...accountEmailOptions,
        })}
      />
      <Stack.Screen
        name="ResetAccountEmail"
        component={ResetAccountEmailRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...resetAccountEmailOptions,
        })}
      />
      <Stack.Screen
        name="GoogleAuthenticator"
        component={GoogleAuthenticatorRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...googleAuthenticatorOptions,
        })}
      />
      <Stack.Screen
        name="GoogleAuthenticatorPassword"
        component={GoogleAuthenticatorPasswordRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...googleAuthenticatorPasswordOptions(props),
        })}
      />
      <Stack.Screen
        name="SetTransactionPassword"
        component={SetTransactionPasswordRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...setTransactionPasswordOptions,
        })}
      />
      <Stack.Screen
        name="LoginDevices"
        component={LoginDevicesRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...loginDevicesOptions,
        })}
      />
      <Stack.Screen
        name="MpcNetworkSettings"
        component={MpcNetworkSettingsRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...mpcNetworkSettingsOptions,
        })}
      />
      <Stack.Screen
        name="About"
        component={AboutRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...aboutOptions,
        })}
      />
      <Stack.Screen
        name="TeamCenter"
        component={TeamCenterRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...teamCenterOptions(props),
        })}
      />
      <Stack.Screen
        name="TeamCenterDetail"
        component={TeamCenterDetailRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...teamCenterDetailOptions(props),
        })}
      />
      <Stack.Screen
        name="Messages"
        component={MessagesHubRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...messagesOptions(props),
        })}
      />
      <Stack.Screen
        name="MessagesCategory"
        component={MessagesCategoryScene}
        options={(props) => ({
          ...screenOptions(props),
          ...messagesCategoryOptions(props),
        })}
      />
      <Stack.Screen
        name="MessagesAnnouncement"
        component={AnnouncementDetailRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...announcementDetailOptions(props),
        })}
      />
      <Stack.Screen
        name="Scan"
        component={ScanRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...scanOptions(props),
        })}
      />
      <Stack.Screen
        name="AmlAutoRules"
        component={AmlAutoRulesRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...amlAutoRulesOptions,
        })}
      />
      <Stack.Screen
        name="AmlQueryRecords"
        component={AmlQueryRecordsRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...amlQueryRecordsOptions(props),
        })}
      />
      <Stack.Screen
        name="AmlManualQuery"
        component={AmlManualQueryRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...amlManualQueryOptions,
        })}
      />
      <Stack.Screen
        name="Whitelist"
        component={AddressBookRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...addressBookOptions,
        })}
      />
      <Stack.Screen
        name="AddressTokenSelect"
        component={AddressTokenSelectRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...addressTokenSelectOptions,
        })}
      />
      <Stack.Screen
        name="AddressEntry"
        component={AddressEntryRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...addressEntryOptions,
        })}
      />
      <Stack.Screen
        name="AddressBatch"
        component={AddressBatchRoute}
        options={(props) => ({
          ...screenOptions(props),
          ...addressBatchOptions,
        })}
      />
      <Stack.Screen
        name="Blacklist"
        component={BlacklistRoute}
        options={blacklistOptions}
      />
      <Stack.Screen
        name="MultiSignInitiatorWait"
        getComponent={() =>
          require('@/scenes/home/multisign/MultiSignInitiatorWaitScene').MultiSignInitiatorWaitScene
        }
        options={screenOptions}
      />
      <Stack.Screen
        name="MultiSignInviteDetail"
        getComponent={() =>
          require('@/scenes/home/multisign/MultiSignInviteDetailScene').MultiSignInviteDetailScene
        }
        options={screenOptions}
      />
      <Stack.Screen
        name="MultiSignParticipantWait"
        getComponent={() =>
          require('@/scenes/home/multisign/MultiSignParticipantWaitScene').MultiSignParticipantWaitScene
        }
        options={screenOptions}
      />
      <Stack.Screen
        name="MultiSignMinerFee"
        getComponent={() =>
          require('@/scenes/home/multisign/MultiSignMinerFeeScene').MultiSignMinerFeeScene
        }
        options={screenOptions}
      />
      <Stack.Screen
        name="MultiSignSigning"
        getComponent={() =>
          require('@/scenes/home/multisign/MultiSignSigningScene').MultiSignSigningScene
        }
        options={screenOptions}
      />
    </Stack.Navigator>
  );
}