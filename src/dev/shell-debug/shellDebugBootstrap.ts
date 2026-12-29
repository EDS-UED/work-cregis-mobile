import { DevSettings } from 'react-native';

import {
  registerShellDebugScenarios,
  type ShellDebugScenario,
} from '@/dev/shell-debug/shellDebugScenarioRegistry';
import { shellDebugNavigateToHomeMain } from '@/dev/shell-debug/shellDebugNavigateToHome';
import { SHELL_DEBUG_HOME_TODO_PAGE_KEYS } from '@/dev/shell-debug/shellDebugNavigation';
import { useShellDebugQaHomePreviewStore } from '@/dev/shell-debug/useShellDebugQaHomePreviewStore';
import {
  useShellDebugQaHomeTodoStore,
  type ShellDebugQaHomeTodoTarget,
} from '@/dev/shell-debug/useShellDebugQaHomeTodoStore';
import {
  useHomeMultiSignStore,
  useHomeStore,
  type HomeTodoFilter,
  type HomeTodoItem,
} from '@/store';

let bootstrapped = false;

function resetHomeTodoQa() {
  useShellDebugQaHomePreviewStore.getState().setMode('off');
  useShellDebugQaHomeTodoStore.getState().clear();
  useHomeStore.getState().resetTodoPermissions();
  useHomeStore.getState().resetTodoItemsSeed();
  useHomeMultiSignStore.getState().clearSession();
  useHomeMultiSignStore.getState().clearInvites();
}

function patchSignItems(patch: Partial<HomeTodoItem>) {
  const items = useHomeStore.getState().todoItems.map((item) =>
    item.category === 'sign' ? { ...item, ...patch } : item,
  );
  useHomeStore.setState({ todoItems: items });
}

function patchSignItemById(id: string, patch: Partial<HomeTodoItem>) {
  const items = useHomeStore.getState().todoItems.map((item) =>
    item.id === id ? { ...item, ...patch } : item,
  );
  useHomeStore.setState({ todoItems: items });
}

function seedMultiSignInvites(count: number, expired = false) {
  const invites = Array.from({ length: count }, (_, index) => ({
    id: `invite-${index + 1}`,
    todoId: 'todo-sign-1',
    inviterName: index === 0 ? 'Campos' : 'Maya Chen',
    inviterEmail: index === 0 ? 'bosscao@gmail.com' : 'maya.chen@quant.inc',
    inviterColorIndex: index,
    invitedAt: '2026/12/21 18:30:00',
    amount: '1.0035',
    currency: 'USDC',
    senderAddress: '0x8f1c9034a12b90de44fa21',
    recipientAddress: '0x3328309c493309c49ab12cd8e',
    expired,
  }));
  useHomeMultiSignStore.getState().setInvites(invites);
}

const LIST: ShellDebugQaHomeTodoTarget = { kind: 'list' };
const SINGLE_SIGN_ID = 'todo-sign-2';
const MULTI_SIGN_ID = 'todo-sign-1';

function detail(todoId: string): ShellDebugQaHomeTodoTarget {
  return { kind: 'detail', todoId };
}

function sign(todoId: string = SINGLE_SIGN_ID): ShellDebugQaHomeTodoTarget {
  return { kind: 'sign', todoId };
}

/** 重置基线 → 注入场景 → 切到所属待办分类 → 交给首页打开落点页。 */
function homeTodoScenario(
  filter: HomeTodoFilter,
  id: string,
  label: string,
  description: string,
  target: ShellDebugQaHomeTodoTarget,
  seed?: () => void,
): ShellDebugScenario {
  return {
    id: `qa:home-todo-${id}`,
    label,
    description,
    pageKey: SHELL_DEBUG_HOME_TODO_PAGE_KEYS[filter],
    apply: () => {
      resetHomeTodoQa();
      seed?.();
      useHomeStore.getState().setTodoFilter(filter);
      shellDebugNavigateToHomeMain();
      useShellDebugQaHomeTodoStore.getState().setPendingTarget(target);
    },
  };
}

function minerFeeScenario(
  id: string,
  label: string,
  description: string,
  todoId: string,
  patch: Partial<HomeTodoItem> = {},
): ShellDebugScenario {
  return homeTodoScenario('sign', `sign-${id}`, label, description, sign(todoId), () =>
    patchSignItemById(todoId, patch),
  );
}

function receiverScenario(
  id: string,
  label: string,
  description: string,
  todoId: string,
  patch: Partial<HomeTodoItem> = {},
): ShellDebugScenario {
  return homeTodoScenario('sign', `sign-${id}`, label, description, detail(todoId), () =>
    patchSignItemById(todoId, patch),
  );
}

function seedMultiSign() {
  patchSignItemById(MULTI_SIGN_ID, {
    walletSignMode: 'multi',
    signThresholdM: 2,
    signThresholdN: 3,
  });
}

const SIGN_MINER_FEE_AND_RECEIVER_SCENARIOS: ShellDebugScenario[] = [
  minerFeeScenario('miner-fee-bitcoin', '矿工费 · Bitcoin（正常）', 'BTC 档位 · 无异常', 'todo-sign-3'),
  minerFeeScenario('miner-fee-evm', '矿工费 · EVM（正常）', '代付 Gas 充足', 'todo-sign-2'),
  minerFeeScenario(
    'miner-fee-evm-gas-insufficient',
    '矿工费 · EVM（余额不足）',
    'Gas 代付余额不足',
    'todo-sign-2',
    { minerFeeAnomaly: 'evm-gas-insufficient' },
  ),
  minerFeeScenario(
    'miner-fee-evm-address-payment',
    '矿工费 · EVM（未开启代付）',
    '仅地址付档位',
    'todo-sign-2',
    { minerFeeAnomaly: 'evm-sponsored-disabled' },
  ),
  minerFeeScenario(
    'miner-fee-ton',
    '矿工费 · The Open Network（正常）',
    'TON 面板 · 无异常',
    'todo-sign-4',
  ),
  minerFeeScenario('miner-fee-tron', '矿工费 · Tron（正常）', 'TRON · 无未激活/余额提示', 'todo-sign-5'),
  minerFeeScenario(
    'miner-fee-tron-inactive-recipient',
    '矿工费 · Tron（接收方地址未激活）',
    '接收方未激活说明',
    'todo-sign-5',
    { minerFeeAnomaly: 'tron-recipient-inactive' },
  ),
  minerFeeScenario(
    'miner-fee-tron-team-balance-insufficient',
    '矿工费 · Tron（余额不足）',
    '团队余额不足 + 充值入口',
    'todo-sign-5',
    { minerFeeAnomaly: 'tron-team-balance-insufficient' },
  ),
  receiverScenario(
    'receiver-danger',
    '接收方异常 · 危险',
    '确认风险后可继续签名',
    'todo-sign-4',
    { receiverAnomaly: 'danger' },
  ),
  receiverScenario(
    'receiver-xrpl-token-inactive',
    'USDT · XRP Ledger（接收方未激活）',
    '不可签名',
    'todo-sign-6',
    { currency: 'USDT', amount: '127,339.0021', minerFeeSymbol: 'XRP', receiverAnomaly: 'inactive' },
  ),
  receiverScenario(
    'receiver-trustline-missing',
    'USDT · XRP Ledger（未建立资产信任）',
    '不可签名',
    'todo-sign-6',
    { currency: 'USDT', amount: '3.0072', minerFeeSymbol: 'XRP', receiverAnomaly: 'trustline-missing' },
  ),
  receiverScenario(
    'receiver-xlm-inactive-min',
    'XLM · 未激活且金额 < 1',
    '0.5 XLM · 不可签名',
    'todo-sign-6',
    { amount: '0.5', receiverAnomaly: 'inactive' },
  ),
  receiverScenario(
    'receiver-xlm-inactive-ok',
    'XLM · 未激活且金额 ≥ 1（可签）',
    '2 XLM 可签',
    'todo-sign-6',
    { amount: '2', receiverAnomaly: 'inactive' },
  ),
];

export function ensureShellDebugBootstrap() {
  if (bootstrapped) {
    return;
  }
  bootstrapped = true;

  const setHomePreview = useShellDebugQaHomePreviewStore.getState().setMode;
  const home = () => useHomeStore.getState();
  const qa = () => useShellDebugQaHomeTodoStore.getState();
  const approval = (
    id: string,
    label: string,
    description: string,
    target: ShellDebugQaHomeTodoTarget,
    seed?: () => void,
  ) => homeTodoScenario('approval', id, label, description, target, seed);
  const signing = (
    id: string,
    label: string,
    description: string,
    target: ShellDebugQaHomeTodoTarget,
    seed?: () => void,
  ) => homeTodoScenario('sign', `sign-${id}`, label, description, target, seed);
  const callback = (
    id: string,
    label: string,
    description: string,
    target: ShellDebugQaHomeTodoTarget,
    seed?: () => void,
  ) => homeTodoScenario('errorCallback', `callback-${id}`, label, description, target, seed);

  registerShellDebugScenarios([
    {
      id: 'qa:home-empty',
      label: '空页面',
      description: '待办空状态',
      pageKey: '*',
      apply: () => {
        setHomePreview('empty');
        shellDebugNavigateToHomeMain();
        qa().setPendingTarget(LIST);
      },
    },
    {
      id: 'qa:home-init-skeleton',
      label: '初始化',
      description: '首屏骨架',
      pageKey: '*',
      apply: () => {
        setHomePreview('page-skeleton');
        shellDebugNavigateToHomeMain();
        qa().setPendingTarget(LIST);
      },
    },
    {
      id: 'qa:home-loading-skeleton',
      label: '加载中',
      description: '列表骨架',
      pageKey: '*',
      apply: () => {
        setHomePreview('data-skeleton');
        shellDebugNavigateToHomeMain();
        qa().setPendingTarget(LIST);
      },
    },
    {
      id: 'qa:reload-app',
      label: 'Reload app',
      description: '重新加载 JS Bundle',
      pageKey: '*',
      apply: () => {
        useShellDebugQaHomePreviewStore.getState().clear();
        qa().clear();
        DevSettings.reload();
      },
    },
    approval('approval-default', '审批（有权限）', '当前账号可审批', LIST, () =>
      home().setTodoApprovalOperable(true),
    ),
    approval('approval-denied', '审批（无权限）', '列表无待审批', LIST, () =>
      home().setTodoApprovalOperable(false),
    ),
    approval('verify-success', '审批（验证·成功）', '通过后 StatusCard', detail('todo-approval-1'), () => {
      home().setTodoApprovalOperable(true);
      qa().setVerifyOutcome('success');
    }),
    approval('verify-processed', '审批（验证·已处理）', '通过后提示已处理', detail('todo-approval-1'), () => {
      home().setTodoApprovalOperable(true);
      qa().setVerifyOutcome('already-processed');
    }),
    signing('default', '签名（默认）', '单签 · 校验通过', detail(SINGLE_SIGN_ID)),
    signing('denied', '签名（无权限）', '列表无待签名', LIST, () => home().setTodoSignOperable(false)),
    signing('processed', '签名（已处理）', '点签名为已处理', detail(SINGLE_SIGN_ID), () =>
      qa().setVerifyOutcome('already-processed'),
    ),
    signing('shard', '签名（未导入分片）', '弹分片引导', sign(), () => {
      home().setWalletShardImported(false);
      patchSignItems({ shardImported: false });
    }),
    signing('blacklist', '签名（黑名单）', '建议驳回', detail(SINGLE_SIGN_ID), () =>
      patchSignItems({ recipientBlacklisted: true }),
    ),
    signing('balance', '签名（余额不足）', 'Toast 余额不足', sign(), () =>
      patchSignItems({ addressBalanceSufficient: false }),
    ),
    signing('quota-team', '签名（额度不足）', '弹额度不足', sign(), () =>
      patchSignItems({
        quotaCheck: 'team-balance-insufficient',
        remainingQuotaUsd: '12.00',
        quotaAlert: 'over',
      }),
    ),
    signing('quota-fee', '签名（超额服务费）', '可继续发送', sign(), () =>
      patchSignItems({
        quotaCheck: 'overage-fee',
        remainingQuotaUsd: '80.00',
        overageFeeUsd: '6.50',
        quotaAlert: 'over',
      }),
    ),
    ...SIGN_MINER_FEE_AND_RECEIVER_SCENARIOS,
    signing(
      'multi',
      '签名（多签）',
      '进等待页',
      { kind: 'multi-sign-wait', todoId: MULTI_SIGN_ID },
      seedMultiSign,
    ),
    signing('invite-one', '签名（邀请·1笔）', '条进详情', { kind: 'invite' }, () =>
      seedMultiSignInvites(1),
    ),
    signing('invite-many', '签名（邀请·多笔）', '条进列表', { kind: 'invite' }, () =>
      seedMultiSignInvites(2),
    ),
    signing('invite-expired', '签名（邀请·过期）', '加入已过期', { kind: 'invite' }, () =>
      seedMultiSignInvites(1, true),
    ),
    signing(
      'member-left',
      '签名（成员离开）',
      '等待页签名失败',
      { kind: 'multi-sign-wait', todoId: MULTI_SIGN_ID },
      () => {
        seedMultiSign();
        qa().setMultiSignFault('member-left');
      },
    ),
    signing(
      'network',
      '签名（网络异常）',
      '引导切 MPC 网络',
      { kind: 'multi-sign-signing', todoId: MULTI_SIGN_ID },
      () => {
        seedMultiSign();
        qa().setMultiSignFault('network');
      },
    ),
    callback('default', '回调（默认）', '可推单/忽略', detail('todo-error-callback-1')),
    callback('no-view', '回调（无查看）', '列表为空', LIST, () => home().setTodoCallbackViewable(false)),
    callback('no-operate', '回调（无操作）', '无推单/忽略', detail('todo-error-callback-1'), () =>
      home().setTodoCallbackOperable(false),
    ),
  ]);
}
