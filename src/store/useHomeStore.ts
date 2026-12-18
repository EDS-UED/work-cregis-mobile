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
  removeTodoItem: (id: string) => void;
  resetTodoItemsSeed: () => void;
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
    senderAddress: '0x8f1c9034a12b90de44fa21',
    recipientAddress: '0x3328309c493309c49ab12cd8e',
    payoutWalletName: 'Treasury',
    memo: null,
    businessType: 'paymentRequest',
    occurredAt: '2027/11/28 13:23:45',
    remark: null,
  },
  {
    initiatorName: 'Alex Mah.',
    initiatorEmail: 'alex.mah@quant.inc',
    initiatorColorIndex: 0,
    senderAddress: '0x7a3f2b8e44a0c12df9e8b01',
    recipientAddress: '0x91f2b8e44a0c12df9e8b01',
    payoutWalletName: 'Main Wallet',
    memo: null,
    businessType: 'paymentRequest',
    occurredAt: '2027/06/08 16:07:00',
    remark: null,
  },
  {
    initiatorName: 'Project Name',
    initiatorEmail: 'ops@quant.inc',
    initiatorColorIndex: 0,
    senderAddress: '0xac1200ff3311bb2200ee99',
    recipientAddress: '0xac1200ff3311bb2200ee99',
    payoutWalletName: 'Ops Wallet',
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
    },
  ];
}

function buildInitialTodoItems(): HomeTodoItem[] {
  const items: HomeTodoItem[] = [
    ...buildApprovalTodoItems(),
    ...buildErrorCallbackTodoItems(),
  ];
  const counts: Record<HomeTodoFilter, number> = {
    approval: 0,
    sign: 32,
    errorCallback: 0,
  };
  let seq = items.length + 1;
  for (const category of ['sign'] as const) {
    const total = counts[category];
    for (let i = 0; i < total; i += 1) {
      const template = todoTemplates[(seq - 1) % todoTemplates.length]!;
      const templateIndex = (seq - 1) % todoTemplates.length;
      items.push({
        ...template,
        currency: mockTodoCurrencyForSeq(seq),
        detail: todoDetailTemplates[templateIndex]!,
        id: `todo-${seq}`,
        category,
      });
      seq += 1;
    }
  }
  return items;
}

const initialTodoItems = buildInitialTodoItems();

function syncTodoFilterCounts(
  items: HomeTodoItem[],
  approvalOperable: boolean,
  accountEmail: string,
): Record<HomeTodoFilter, number> {
  return homeTodoFilterCounts(items, { approvalOperable, accountEmail });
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
      filterCounts: syncTodoFilterCounts(
        state.todoItems,
        state.todoApprovalOperable,
        accountEmail,
      ),
    })),
  switchLoginAccount: ({ name, email, avatarColorIndex }) =>
    set((state) => ({
      userDisplayName: name,
      accountEmail: email,
      userAvatarUri: null,
      userAvatarColorIndex: avatarColorIndex,
      filterCounts: syncTodoFilterCounts(state.todoItems, state.todoApprovalOperable, email),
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
      filterCounts: syncTodoFilterCounts(state.todoItems, todoApprovalOperable, state.accountEmail),
    })),
  todoItems: initialTodoItems,
  filterCounts: syncTodoFilterCounts(initialTodoItems, true, DEFAULT_ACCOUNT_EMAIL),
  removeTodoItem: (id) =>
    set((state) => {
      const todoItems = state.todoItems.filter((item) => item.id !== id);
      return {
        todoItems,
        filterCounts: syncTodoFilterCounts(
          todoItems,
          state.todoApprovalOperable,
          state.accountEmail,
        ),
      };
    }),
  resetTodoItemsSeed: () =>
    set((state) => {
      const todoItems = buildInitialTodoItems();
      return {
        todoItems,
        todoFilter: 'approval',
        filterCounts: syncTodoFilterCounts(
          todoItems,
          state.todoApprovalOperable,
          state.accountEmail,
        ),
      };
    }),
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
