import type { NavigatorScreenParams } from '@react-navigation/native';

import type { MessageCategory } from '@/scenes/messages/messagesMock';
import type { TeamCenterDetailId } from '@/scenes/team/teamCenterDetail';
import type { TabRouteName } from '@/types/app';

export type HomeStackParamList = {
  HomeMain: undefined;
  AssetDistribution: undefined;
  PersonalCenter: undefined;
  ProfileEdit: undefined;
  IdentityVerification: undefined;
  AccountEmail: undefined;
  ResetAccountEmail: undefined;
  GoogleAuthenticator: undefined;
  GoogleAuthenticatorPassword: undefined;
  SetTransactionPassword: undefined;
  LoginDevices: undefined;
  MpcNetworkSettings: undefined;
  About: undefined;
  TeamCenter: undefined;
  TeamCenterDetail: { id: TeamCenterDetailId };
  Messages: undefined;
  MessagesCategory: { category: MessageCategory };
  MessagesAnnouncement: { id: string };
  /** `address`：白名单 / 黑名单新建地址扫码，识别到正确地址后回填。缺省为首页扫码。 */
  Scan: { intent?: 'address' } | undefined;
  AmlAutoRules: undefined;
  AmlQueryRecords: undefined;
  AmlManualQuery: undefined;
  Whitelist: { list?: 'whitelist' | 'blacklist'; entry?: number } | undefined;
  AddressTokenSelect: undefined;
  AddressEntry: undefined;
  AddressBatch: undefined;
  Blacklist: { address: string };
  MultiSignInitiatorWait: undefined;
  MultiSignInviteDetail: { inviteId: string };
  MultiSignParticipantWait: undefined;
  MultiSignMinerFee: undefined;
  MultiSignSigning: undefined;
};

export type CollaborationStackParamList = {
  CollaborationList: undefined;
  CollaborationDetail: { id: string; title: string };
};

/** 通知 Hub / 分类 / 公告 · Home 栈与 Wallet 栈共用路由名与 Scene。 */
export type MessagesStackParamList = Pick<
  HomeStackParamList,
  'Messages' | 'MessagesCategory' | 'MessagesAnnouncement'
>;

export type AssetsStackParamList = {
  AssetsMain: undefined;
};

export type TransactionRecordsStackParamList = {
  TransactionRecordsMain: undefined;
  CompareHomeLayout39: undefined;
  NotificationDiffHub: undefined;
  NotificationDiffCategory: { category: MessageCategory };
  NotificationDiffAnnouncement: { id: string };
};

export type AuthStackParamList = {
  Welcome: undefined;
  AccountLogin: undefined;
  SignInEmail: undefined;
  LoginEmail: undefined;
  SignInCode: { email: string; login?: boolean };
  SignInAuthenticator: { email: string };
  SignInAuthenticatorKey: { email: string };
  SignInIdentity: { email: string };
};

export type RootTabParamList = {
  Home: NavigatorScreenParams<HomeStackParamList> | undefined;
  Wallet: NavigatorScreenParams<AssetsStackParamList> | undefined;
  Collaboration: NavigatorScreenParams<CollaborationStackParamList> | undefined;
  /** 与 Home 同栈路由（根屏为冻结「当前版」主页）；通知对比见 `TransactionRecordsStackParamList` 壳栈（未挂 Tab）。 */
  TransactionRecords: NavigatorScreenParams<HomeStackParamList> | undefined;
};

export const tabRouteNames: TabRouteName[] = ['Home', 'Wallet', 'Collaboration', 'TransactionRecords'];

export const tabI18nKeys: Record<
  TabRouteName,
  `tabs.${'home' | 'wallet' | 'collaboration' | 'transactionRecords'}`
> = {
  Home: 'tabs.home',
  Wallet: 'tabs.wallet',
  Collaboration: 'tabs.collaboration',
  TransactionRecords: 'tabs.transactionRecords',
};
