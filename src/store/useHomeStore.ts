import type { ImageSourcePropType } from 'react-native';
import { create } from 'zustand';

import companyAvatar from '../../assets/company-avatar.png';
import companyAvatar1 from '../../assets/company-avatar-1.png';
import companyAvatar2 from '../../assets/company-avatar-2.png';
import companyAvatar3 from '../../assets/company-avatar-3.png';
import {
  DEFAULT_QUICK_ENTRY_IDS,
  type QuickServiceId,
} from '@/scenes/home/homeQuickServicesCatalog';
import type { DetailApprovalProgressInput } from '@/scenes/home/detail-progress/detailApprovalProgress.types';
import { homeTodoFilterCounts } from '@/scenes/home/homeTodoVisibility';

export type TeamPlanTier = 'basic' | 'advanced' | 'business' | 'enterprise';

export type TeamSwitcherItem = {
  id: string;
  name: string;
  planTier: TeamPlanTier;
  avatarSource?: ImageSourcePropType;
  colorIndex?: number;
};

export type HomeTodoFilter = 'approval' | 'sign' | 'errorCallback';

export type HomeTodoSheetBusinessType = 'paymentRequest' | 'withdrawal';

export type HomeTodoSheetDetail = {
  initiatorName: string;
  initiatorEmail: string;
  initiatorColorIndex: number;
  senderAddress: string;
  recipientAddress: string;
  payoutWalletName: string;
  memo: string | null;
  businessType: HomeTodoSheetBusinessType;
  occurredAt: string;
  remark: string | null;
};

export type HomeTodoApprovalStatus = 'pending' | 'processed';

export type HomeTodoQuotaAlert = 'none' | 'near' | 'over';
export type HomeTodoQuotaCheck = 'ok' | 'team-balance-insufficient' | 'overage-fee';
export type HomeTodoWalletSignMode = 'single' | 'multi';

/** 待签名 · 矿工费网络 Mock（单签 Sheet 二级页 / 多签栈页共用单位）。 */
export type HomeTodoMinerFeeNetwork =
  | 'evm'
  | 'bitcoin'
  | 'tron'
  | 'ton'
  | 'xrp-stellar';

/** 矿工费异常态 · 默认无，由 QA 场景写入。 */
export type HomeTodoMinerFeeAnomaly =
  | 'evm-gas-insufficient'
  | 'evm-sponsored-disabled'
  | 'tron-recipient-inactive'
  | 'tron-team-balance-insufficient';

/** 接收方异常态 · 黑名单沿用 `recipientBlacklisted`。 */
export type HomeTodoReceiverAnomaly = 'danger' | 'inactive' | 'trustline-missing';

export type HomeTodoItem = {
  id: string;
  category: HomeTodoFilter;
  amount: string;
  currency: string;
  /** 副文本加粗前缀（如 Project Name） */
  descriptionHighlight: string;
  /** 副文本常规后缀（含 leading space，如 " Request for withdrawal"） */
  descriptionRest: string;
  timestamp: string;
  detail: HomeTodoSheetDetail;
  /** 待审批 · 当前登录用户须为审批人邮箱才展示。 */
  approverEmail?: string;
  approvalStatus?: HomeTodoApprovalStatus;
  /** 待签名 · 空则未指定签名人。 */
  signerEmail?: string | null;
  signStatus?: HomeTodoApprovalStatus;
  quotaAlert?: HomeTodoQuotaAlert;
  quotaCheck?: HomeTodoQuotaCheck;
  remainingQuotaUsd?: string;
  overageFeeUsd?: string;
  walletSignMode?: HomeTodoWalletSignMode;
  signThresholdM?: number;
  signThresholdN?: number;
  minerFeeNetwork?: HomeTodoMinerFeeNetwork;
  /** 矿工费模拟单位 · 如 ETH / BTC / TRX / TON / XLM。 */
  minerFeeSymbol?: string;
  minerFeeAnomaly?: HomeTodoMinerFeeAnomaly;
  shardImported?: boolean;
  recipientBlacklisted?: boolean;
  receiverAnomaly?: HomeTodoReceiverAnomaly;
  addressBalanceSufficient?: boolean;
  callbackUrl?: string;
  /** 审批进度数据源 · 缺省时按 category 走 Desktop 同源 seed。 */
  detailProgressInput?: DetailApprovalProgressInput;
};

/** 与首页顶栏 `companyName` 一致 · 切换列表默认第 2 项。 */
const MOCK_COMPANY_NAME = 'Quant Inc.';

/** 四个团队各对应一档版本（基础 / 高级 / 商业 / 企业）。 */
const TEAM_SWITCHER_SEED: TeamSwitcherItem[] = [
  {
    id: 'tm_tony',
    name: '深度求锁科技',
    planTier: 'basic',
    colorIndex: 4,
    avatarSource: companyAvatar1,
  },
  {
    id: 'tm_product',
    name: MOCK_COMPANY_NAME,
    planTier: 'advanced',
    avatarSource: companyAvatar,
  },
  {
    id: 'tm_hello',
    name: 'ClearPath Ltd.',
    planTier: 'business',
    colorIndex: 7,
    avatarSource: companyAvatar2,
  },
  {
    id: 'tm_test2',
    name: 'Bridge Inc.',
    planTier: 'enterprise',
    colorIndex: 1,
    avatarSource: companyAvatar3,
  },
];

type HomeState = {
  companyName: string;
  activeTeamId: string;
  teams: TeamSwitcherItem[];
  setActiveTeam: (teamId: string) => void;
  setTeamSwitcherOrder: (teams: TeamSwitcherItem[]) => void;
  teamDisplayName: string;
  teamPlanTier: TeamPlanTier;
  teamSubscriptionExpires: string;
  teamId: string;
  teamAccountBalance: string;
  teamGasBalance: string;
  teamGasBalanceFiat: string;
  userDisplayName: string;
  setUserDisplayName: (name: string) => void;
  /** 登录邮箱 · 重置电子邮箱后更新。 */
  accountEmail: string;
  setAccountEmail: (email: string) => void;
  /** 登录页切换已保存账户：姓名、邮箱与头像色。 */
  switchLoginAccount: (account: {
    name: string;
    email: string;
    avatarColorIndex: number;
  }) => void;
  /** 交易密码是否已设置。默认未设置。 */
  transactionPasswordSet: boolean;
  setTransactionPasswordSet: (set: boolean) => void;
  /** 交易密码强度 · 已设置时展示三竖条（默认强，逻辑后续接入）。 */
  transactionPasswordStrength: 'strong' | 'medium' | 'weak';
  setTransactionPasswordStrength: (strength: 'strong' | 'medium' | 'weak') => void;
  identityVerified: boolean;
  setIdentityVerified: (verified: boolean) => void;
  googleAuthenticatorBound: boolean;
  setGoogleAuthenticatorBound: (bound: boolean) => void;
  passkeyBound: boolean;
  setPasskeyBound: (bound: boolean) => void;
  /** 个人头像本地 uri · 未设置时用色板首字母。 */
  userAvatarUri: string | null;
  setUserAvatarUri: (uri: string | null) => void;
  userAvatarColorIndex: number;
  totalBalanceDisplay: string;
  balanceVisible: boolean;
  todoFilter: HomeTodoFilter;
  filterCounts: Record<HomeTodoFilter, number>;
  todoItems: HomeTodoItem[];
  /** 是否具备待审批通过/驳回权限；无权限则不展示待审批数据。 */
  todoApprovalOperable: boolean;
  setTodoApprovalOperable: (operable: boolean) => void;
  /** 是否具备签名操作权限；无权限则不展示待签名数据。 */
  todoSignOperable: boolean;
  setTodoSignOperable: (operable: boolean) => void;
  /** 是否具备项目查看权限；无权限则异常回调为空。 */
  todoCallbackViewable: boolean;
  setTodoCallbackViewable: (viewable: boolean) => void;
  /** 是否具备回调处理权限；无权限则不展示推单/忽略。 */
  todoCallbackOperable: boolean;
  setTodoCallbackOperable: (operable: boolean) => void;
  /** 当前设备是否已导入钱包分片。 */
  walletShardImported: boolean;
  setWalletShardImported: (imported: boolean) => void;
  markTodoProcessed: (id: string) => void;
  removeTodoItem: (id: string) => void;
  resetTodoItemsSeed: () => void;
  resetTodoPermissions: () => void;
  /** 首页快捷入口（最多 7）· 与服务 Sheet 同步。 */
  quickEntryIds: QuickServiceId[];
  setQuickEntryIds: (ids: QuickServiceId[]) => void;
  toggleBalanceVisible: () => void;
  setTodoFilter: (filter: HomeTodoFilter) => void;
  /** 通知「标记为已读」后，列表红点与分类角标全部隐藏。 */
  notificationsMarkedRead: boolean;
  markAllNotificationsRead: () => void;
  /** 交易记录 · 通知模板差异流 · 独立已读状态（不影响首页铃铛角标）。 */
  notificationDiffMarkedRead: boolean;
  markAllNotificationDiffRead: () => void;
};

/** @see `.cursor/rules/work.md` §4.3 */
export const HOME_TODO_MOCK_CURRENCIES_FIRST_10 = [
  'HYPE',
  'TON',
  'ZEC',
  'USDT',
  'AAVE',
  'MNT',
  'GBG',
  '1INCH',
  'DEEP',
  'AVAX',
] as const;

const todoDetailTemplates: HomeTodoSheetDetail[] = [
  {
    initiatorName: 'Campos',
    initiatorEmail: 'bosscao@gmail.com',
    initiatorColorIndex: 0,
    senderAddress: '0x8f1c9034a12b90de44fa21ab56cd7890ef123456',
    recipientAddress: '0x3328309c493309c49ab12cd8e5f6a7b8c9d0e1f2',
    payoutWalletName: 'Pixel Studio Pr.',
    memo: null,
    businessType: 'paymentRequest',
    occurredAt: '2027/11/28 13:23:45',
    remark: null,
  },
  {
    initiatorName: 'Alex Mah.',
    initiatorEmail: 'alex.mah@quant.inc',
    initiatorColorIndex: 0,
    senderAddress: '0x7a3f2b8e44a0c12df9e8b01c3d4e5f60718293ab',
    recipientAddress: '0x91f2b8e44a0c12df9e8b01fedcba9876543210ab',
    payoutWalletName: 'Northwind Treasury',
    memo: null,
    businessType: 'paymentRequest',
    occurredAt: '2027/06/08 16:07:00',
    remark: null,
  },
  {
    initiatorName: 'Project Name',
    initiatorEmail: '',
    initiatorColorIndex: 0,
    senderAddress: '0xac1200ff3311bb22009988776655443322110099',
    recipientAddress: '0xdeadbeefcafebabe112233445566778899aabbcc',
    payoutWalletName: 'Test',
    memo: 'SETTLE-0627',
    businessType: 'withdrawal',
    occurredAt: '2027/06/08 16:07:00',
    remark: '月末结算',
  },
];

const todoTemplates: Omit<HomeTodoItem, 'id' | 'category' | 'currency' | 'detail'>[] = [
  {
    amount: '1.0035',
    descriptionHighlight: 'Campos',
    descriptionRest: ' 发起付款申请',
    timestamp: '11/28 13:23',
  },
  {
    amount: '2.000000078',
    descriptionHighlight: 'Alex Mah.',
    descriptionRest: ' 发起付款申请',
    timestamp: '06/08 16:07',
  },
  {
    amount: '5,087.005',
    descriptionHighlight: 'Name',
    descriptionRest: ' 发起提现',
    timestamp: '06/08 16:07',
  },
];

function mockTodoCurrencyForSeq(seq: number): string {
  const order = HOME_TODO_MOCK_CURRENCIES_FIRST_10;
  return order[(seq - 1) % order.length]!;
}

const DEFAULT_ACCOUNT_EMAIL = 'testo@gmail.com';

function buildApprovalTodoItems(): HomeTodoItem[] {
  return [
    {
      id: 'todo-approval-1',
      category: 'approval',
      amount: '0.8420',
      currency: 'AAVE',
      descriptionHighlight: 'Campos',
      descriptionRest: ' 发起付款申请',
      timestamp: '11/28 13:23',
      detail: todoDetailTemplates[0]!,
      approverEmail: DEFAULT_ACCOUNT_EMAIL,
      approvalStatus: 'pending',
      walletSignMode: 'multi',
      signThresholdM: 2,
      signThresholdN: 3,
    },
    {
      id: 'todo-approval-2',
      category: 'approval',
      amount: '0.2841',
      currency: 'ZEC',
      descriptionHighlight: 'Maya Chen',
      descriptionRest: ' 发起付款申请',
      timestamp: '06/07 09:15',
      detail: todoDetailTemplates[2]!,
      approverEmail: DEFAULT_ACCOUNT_EMAIL,
      approvalStatus: 'pending',
    },
    {
      id: 'todo-approval-3',
      category: 'approval',
      amount: '2.000000078',
      currency: 'HYPE',
      descriptionHighlight: 'Alex Mah.',
      descriptionRest: ' 发起付款申请',
      timestamp: '06/08 16:07',
      detail: todoDetailTemplates[1]!,
      approverEmail: DEFAULT_ACCOUNT_EMAIL,
      approvalStatus: 'pending',
    },
  ];
}

function buildErrorCallbackTodoItems(): HomeTodoItem[] {
  return [
    {
      id: 'todo-error-callback-1',
      category: 'errorCallback',
      amount: '1,240.50',
      currency: 'TRX',
      descriptionHighlight: 'Campos',
      descriptionRest: ' 发起付款申请',
      timestamp: '11/28 13:23',
      detail: todoDetailTemplates[0]!,
      callbackUrl: 'https://api.quant.inc/callback/payout',
    },
    {
      id: 'todo-error-callback-2',
      category: 'errorCallback',
      amount: '8,502.003',
      currency: 'XLM',
      descriptionHighlight: 'Alex Mah.',
      descriptionRest: ' 发起付款申请',
      timestamp: '06/08 16:07',
      detail: todoDetailTemplates[1]!,
      callbackUrl: 'https://api.quant.inc/callback/settle',
    },
  ];
}

function signTodoSeedBase(
  partial: Pick<HomeTodoItem, 'id'> &
    Partial<
      Pick<
        HomeTodoItem,
        | 'amount'
        | 'descriptionHighlight'
        | 'descriptionRest'
        | 'timestamp'
        | 'signerEmail'
        | 'quotaAlert'
        | 'walletSignMode'
        | 'signThresholdM'
        | 'signThresholdN'
        | 'minerFeeNetwork'
        | 'minerFeeSymbol'
      >
    > & { detailIndex: number; currency: string },
): HomeTodoItem {
  const template = todoTemplates[partial.detailIndex % todoTemplates.length]!;
  const detail = todoDetailTemplates[partial.detailIndex % todoDetailTemplates.length]!;
  return {
    id: partial.id,
    category: 'sign',
    amount: partial.amount ?? template.amount,
    currency: partial.currency,
    descriptionHighlight: partial.descriptionHighlight ?? template.descriptionHighlight,
    descriptionRest: partial.descriptionRest ?? template.descriptionRest,
    timestamp: partial.timestamp ?? template.timestamp,
    detail,
    signerEmail: partial.signerEmail ?? DEFAULT_ACCOUNT_EMAIL,
    signStatus: 'pending',
    quotaAlert: partial.quotaAlert ?? 'none',
    quotaCheck: 'ok',
    remainingQuotaUsd: '12,800.00',
    overageFeeUsd: '0',
    walletSignMode: partial.walletSignMode ?? 'single',
    signThresholdM: partial.signThresholdM,
    signThresholdN: partial.signThresholdN,
    minerFeeNetwork: partial.minerFeeNetwork ?? 'evm',
    minerFeeSymbol: partial.minerFeeSymbol ?? 'ETH',
    shardImported: true,
    recipientBlacklisted: false,
    addressBalanceSufficient: true,
  };
}

function buildSignTodoItems(): HomeTodoItem[] {
  return [
    signTodoSeedBase({
      id: 'todo-sign-1',
      currency: 'USDC',
      amount: '100.5',
      detailIndex: 0,
      walletSignMode: 'multi',
      signThresholdM: 2,
      signThresholdN: 3,
      minerFeeNetwork: 'evm',
      minerFeeSymbol: 'ETH',
    }),
    signTodoSeedBase({
      id: 'todo-sign-2',
      currency: 'AAVE',
      amount: '2.08',
      detailIndex: 1,
      signerEmail: null,
      quotaAlert: 'near',
      minerFeeNetwork: 'evm',
      minerFeeSymbol: 'ETH',
    }),
    signTodoSeedBase({
      id: 'todo-sign-3',
      currency: 'BTC',
      amount: '23.000000012',
      detailIndex: 2,
      signerEmail: null,
      minerFeeNetwork: 'bitcoin',
      minerFeeSymbol: 'BTC',
    }),
    signTodoSeedBase({
      id: 'todo-sign-4',
      currency: 'TON',
      amount: '12.5',
      detailIndex: 0,
      minerFeeNetwork: 'ton',
      minerFeeSymbol: 'TON',
    }),
    signTodoSeedBase({
      id: 'todo-sign-5',
      currency: 'JST',
      amount: '1,480.25',
      detailIndex: 1,
      signerEmail: null,
      minerFeeNetwork: 'tron',
      minerFeeSymbol: 'TRX',
    }),
    signTodoSeedBase({
      id: 'todo-sign-6',
      currency: 'XLM',
      amount: '15.11',
      detailIndex: 2,
      minerFeeNetwork: 'xrp-stellar',
      minerFeeSymbol: 'XLM',
    }),
  ];
}

function buildInitialTodoItems(): HomeTodoItem[] {
  return [
    ...buildApprovalTodoItems(),
    ...buildSignTodoItems(),
    ...buildErrorCallbackTodoItems(),
  ];
}

const initialTodoItems = buildInitialTodoItems();

function syncTodoFilterCounts(
  items: HomeTodoItem[],
  state: Pick<
    HomeState,
    | 'todoApprovalOperable'
    | 'todoSignOperable'
    | 'todoCallbackViewable'
    | 'accountEmail'
  >,
): Record<HomeTodoFilter, number> {
  return homeTodoFilterCounts(items, {
    approvalOperable: state.todoApprovalOperable,
    signOperable: state.todoSignOperable,
    callbackViewable: state.todoCallbackViewable,
    accountEmail: state.accountEmail,
  });
}

const defaultTeam =
  TEAM_SWITCHER_SEED.find((team) => team.name === MOCK_COMPANY_NAME) ??
  TEAM_SWITCHER_SEED[1]!;

export const useHomeStore = create<HomeState>((set, get) => ({
  companyName: MOCK_COMPANY_NAME,
  activeTeamId: defaultTeam.id,
  teams: TEAM_SWITCHER_SEED,
  setActiveTeam: (teamId) => {
    const team = get().teams.find((item) => item.id === teamId);
    if (!team) return;
    set({
      activeTeamId: teamId,
      teamDisplayName: team.name,
      companyName: team.name,
      teamId,
      teamPlanTier: team.planTier,
    });
  },
  setTeamSwitcherOrder: (teams) => {
    const { activeTeamId } = get();
    const active = teams.find((item) => item.id === activeTeamId);
    if (active) {
      set({ teams });
      return;
    }
    const fallback = teams[0];
    if (!fallback) {
      set({ teams });
      return;
    }
    set({
      teams,
      activeTeamId: fallback.id,
      teamDisplayName: fallback.name,
      companyName: fallback.name,
      teamId: fallback.id,
      teamPlanTier: fallback.planTier,
    });
  },
  teamDisplayName: defaultTeam.name,
  teamPlanTier: defaultTeam.planTier,
  teamSubscriptionExpires: '2028/12/30',
  teamId: defaultTeam.id,
  teamAccountBalance: '$1,280.53',
  teamGasBalance: '0.045 ETH',
  teamGasBalanceFiat: '($145.20)',
  userDisplayName: 'Alex Mah.',
  setUserDisplayName: (userDisplayName) => set({ userDisplayName }),
  accountEmail: DEFAULT_ACCOUNT_EMAIL,
  setAccountEmail: (accountEmail) =>
    set((state) => ({
      accountEmail,
      filterCounts: syncTodoFilterCounts(state.todoItems, { ...state, accountEmail }),
    })),
  switchLoginAccount: ({ name, email, avatarColorIndex }) =>
    set((state) => ({
      userDisplayName: name,
      accountEmail: email,
      userAvatarUri: null,
      userAvatarColorIndex: avatarColorIndex,
      filterCounts: syncTodoFilterCounts(state.todoItems, { ...state, accountEmail: email }),
    })),
  transactionPasswordSet: false,
  setTransactionPasswordSet: (transactionPasswordSet) => set({ transactionPasswordSet }),
  transactionPasswordStrength: 'strong',
  setTransactionPasswordStrength: (transactionPasswordStrength) => set({ transactionPasswordStrength }),
  identityVerified: false,
  setIdentityVerified: (identityVerified) => set({ identityVerified }),
  googleAuthenticatorBound: false,
  setGoogleAuthenticatorBound: (googleAuthenticatorBound) => set({ googleAuthenticatorBound }),
  passkeyBound: false,
  setPasskeyBound: (passkeyBound) => set({ passkeyBound }),
  userAvatarUri: null,
  setUserAvatarUri: (userAvatarUri) => set({ userAvatarUri }),
  /** DS 头像色板 index 1 · `web3-avatar-2`（`#256034`）。 */
  userAvatarColorIndex: 1,
  totalBalanceDisplay: '$730,650.83',
  balanceVisible: true,
  todoFilter: 'approval',
  todoApprovalOperable: true,
  setTodoApprovalOperable: (todoApprovalOperable) =>
    set((state) => ({
      todoApprovalOperable,
      filterCounts: syncTodoFilterCounts(state.todoItems, { ...state, todoApprovalOperable }),
    })),
  todoSignOperable: true,
  setTodoSignOperable: (todoSignOperable) =>
    set((state) => ({
      todoSignOperable,
      filterCounts: syncTodoFilterCounts(state.todoItems, { ...state, todoSignOperable }),
    })),
  todoCallbackViewable: true,
  setTodoCallbackViewable: (todoCallbackViewable) =>
    set((state) => ({
      todoCallbackViewable,
      filterCounts: syncTodoFilterCounts(state.todoItems, { ...state, todoCallbackViewable }),
    })),
  todoCallbackOperable: true,
  setTodoCallbackOperable: (todoCallbackOperable) => set({ todoCallbackOperable }),
  walletShardImported: true,
  setWalletShardImported: (walletShardImported) =>
    set((state) => ({
      walletShardImported,
      todoItems: walletShardImported
        ? state.todoItems.map((item) =>
            item.category === 'sign' ? { ...item, shardImported: true } : item,
          )
        : state.todoItems,
    })),
  todoItems: initialTodoItems,
  filterCounts: syncTodoFilterCounts(initialTodoItems, {
    todoApprovalOperable: true,
    todoSignOperable: true,
    todoCallbackViewable: true,
    accountEmail: DEFAULT_ACCOUNT_EMAIL,
  }),
  markTodoProcessed: (id) =>
    set((state) => {
      const todoItems = state.todoItems.map((item) =>
        item.id === id
          ? { ...item, approvalStatus: 'processed' as const, signStatus: 'processed' as const }
          : item,
      );
      return {
        todoItems,
        filterCounts: syncTodoFilterCounts(todoItems, state),
      };
    }),
  removeTodoItem: (id) =>
    set((state) => {
      const todoItems = state.todoItems.filter((item) => item.id !== id);
      return {
        todoItems,
        filterCounts: syncTodoFilterCounts(todoItems, state),
      };
    }),
  resetTodoItemsSeed: () =>
    set((state) => {
      const todoItems = buildInitialTodoItems();
      return {
        todoItems,
        todoFilter: 'approval',
        filterCounts: syncTodoFilterCounts(todoItems, state),
      };
    }),
  resetTodoPermissions: () =>
    set((state) => ({
      todoApprovalOperable: true,
      todoSignOperable: true,
      todoCallbackViewable: true,
      todoCallbackOperable: true,
      walletShardImported: true,
      filterCounts: syncTodoFilterCounts(state.todoItems, {
        ...state,
        todoApprovalOperable: true,
        todoSignOperable: true,
        todoCallbackViewable: true,
      }),
    })),
  quickEntryIds: [...DEFAULT_QUICK_ENTRY_IDS],
  setQuickEntryIds: (quickEntryIds) =>
    set({ quickEntryIds: quickEntryIds.slice(0, 7) }),
  toggleBalanceVisible: () => set((state) => ({ balanceVisible: !state.balanceVisible })),
  setTodoFilter: (todoFilter) => set({ todoFilter }),
  notificationsMarkedRead: false,
  markAllNotificationsRead: () => set({ notificationsMarkedRead: true }),
  notificationDiffMarkedRead: false,
  markAllNotificationDiffRead: () => set({ notificationDiffMarkedRead: true }),
}));
