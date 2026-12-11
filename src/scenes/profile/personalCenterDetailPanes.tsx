import type { ComponentType } from 'react';

import type { HomeStackParamList } from '@/navigation/types';

/**
 * 个人中心可落并排主视图的子页。
 * `IdentityVerification` 不在内 — 其 `beforeRemove` 离开拦截挂在所在 Screen 上，嵌入后会拦个人中心出栈。
 */
export type PersonalCenterPaneRoute = Extract<
  keyof HomeStackParamList,
  | 'ProfileEdit'
  | 'AccountEmail'
  | 'GoogleAuthenticator'
  | 'SetTransactionPassword'
  | 'LoginDevices'
  | 'MpcNetworkSettings'
  | 'About'
>;

export const PERSONAL_CENTER_DEFAULT_PANE: PersonalCenterPaneRoute = 'ProfileEdit';

const loaders: Record<PersonalCenterPaneRoute, () => ComponentType> = {
  ProfileEdit: () => require('@/scenes/profile/ProfileEditScene').ProfileEditScene,
  AccountEmail: () => require('@/scenes/profile/AccountEmailScene').AccountEmailScene,
  GoogleAuthenticator: () =>
    require('@/scenes/profile/GoogleAuthenticatorScene').GoogleAuthenticatorScene,
  SetTransactionPassword: () =>
    require('@/scenes/profile/SetTransactionPasswordScene').SetTransactionPasswordScene,
  LoginDevices: () => require('@/scenes/profile/LoginDevicesScene').LoginDevicesScene,
  MpcNetworkSettings: () =>
    require('@/scenes/profile/MpcNetworkSettingsScene').MpcNetworkSettingsScene,
  About: () => require('@/scenes/profile/AboutScene').AboutScene,
};

const cache: Partial<Record<PersonalCenterPaneRoute, ComponentType>> = {};

export function PersonalCenterDetailPane({ route }: { route: PersonalCenterPaneRoute }) {
  const Screen = (cache[route] ??= loaders[route]());
  return <Screen key={route} />;
}
