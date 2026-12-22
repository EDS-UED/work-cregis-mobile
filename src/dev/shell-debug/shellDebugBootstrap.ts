import { DevSettings } from 'react-native';

import { registerShellDebugScenarios } from '@/dev/shell-debug/shellDebugScenarioRegistry';
import { shellDebugNavigateToHomeMain } from '@/dev/shell-debug/shellDebugNavigateToHome';
import { useShellDebugQaHomePreviewStore } from '@/dev/shell-debug/useShellDebugQaHomePreviewStore';
import { useShellDebugQaHomeTodoStore } from '@/dev/shell-debug/useShellDebugQaHomeTodoStore';
import { useHomeMultiSignStore, useHomeStore, type HomeTodoItem } from '@/store';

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

function seedMultiSignInvites(count: number, expired = false) {
  const invites = Array.from({ length: count }, (_, index) => ({
    id: `invite-${index + 1}`,
    todoId: 'todo-sign-1',
    inviterName: index === 0 ? 'Campos' : 'Maya Chen',
    inviterEmail: index === 0 ? 'bosscao@gmail.com' : 'maya.chen@quant.inc',
    inviterColorIndex: index,
    invitedAt: '2026/12/21 18:30:00',
    amount: '1.0035',
    currency: 'USDT',
    senderAddress: '0x8f1c9034a12b90de44fa21',
    recipientAddress: '0x3328309c493309c49ab12cd8e',
    expired,
  }));
  useHomeMultiSignStore.getState().setInvites(invites);
}

export function ensureShellDebugBootstrap() {
  if (bootstrapped) {
    return;
  }
  bootstrapped = true;

  const setHomePreview = useShellDebugQaHomePreviewStore.getState().setMode;

  registerShellDebugScenarios([
    {
      id: 'qa:home-empty',
      label: '空页面',
      description: '待办区空状态 · 标准空页面',
      pageKey: '*',
      apply: () => {
        setHomePreview('empty');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-init-skeleton',
      label: '初始化',
      description: '首屏结构骨架 · 资产区与入口占位',
      pageKey: '*',
      apply: () => {
        setHomePreview('page-skeleton');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-loading-skeleton',
      label: '加载中',
      description: '布局已就绪 · 列表区数据骨架',
      pageKey: '*',
      apply: () => {
        setHomePreview('data-skeleton');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:reload-app',
      label: 'Reload app',
      description: '重新加载 JS Bundle',
      pageKey: '*',
      apply: () => {
        useShellDebugQaHomePreviewStore.getState().clear();
        useShellDebugQaHomeTodoStore.getState().clear();
        DevSettings.reload();
      },
    },
    {
      id: 'qa:home-todo-approval-default',
      label: '待审批·有权限(2)',
      description: '生产两条待审批 · 当前账号为审批人',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoApprovalOperable(true);
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-approval-denied',
      label: '待审批·无权限',
      description: '无审批操作权限 · 不展示待审批数据',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoApprovalOperable(false);
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-verify-success',
      label: '验证后·操作成功',
      description: '两条待审批 · 验证通过后吐司「操作成功」',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoApprovalOperable(true);
        useShellDebugQaHomeTodoStore.getState().setVerifyOutcome('success');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-verify-processed',
      label: '验证后·已处理',
      description: '两条待审批 · 验证通过后吐司「该交易已被处理」',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoApprovalOperable(true);
        useShellDebugQaHomeTodoStore.getState().setVerifyOutcome('already-processed');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-default',
      label: '待签名·默认',
      description: '有签名权限 · 单签 · 校验全部通过',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoFilter('sign');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-denied',
      label: '待签名·无权限',
      description: '无签名操作权限 · 不展示待签名数据',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoSignOperable(false);
        useHomeStore.getState().setTodoFilter('sign');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-processed',
      label: '待签名·已处理',
      description: '点签名提示「该交易已被处理」并刷新',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoFilter('sign');
        useShellDebugQaHomeTodoStore.getState().setVerifyOutcome('already-processed');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-shard',
      label: '待签名·未导入分片',
      description: '点签名弹出分片导入引导',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setWalletShardImported(false);
        patchSignItems({ shardImported: false });
        useHomeStore.getState().setTodoFilter('sign');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-blacklist',
      label: '待签名·黑名单',
      description: '接收方为黑名单 · 弹窗建议驳回',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        patchSignItems({ recipientBlacklisted: true });
        useHomeStore.getState().setTodoFilter('sign');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-balance',
      label: '待签名·余额不足',
      description: '点签名提示「余额不足」',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        patchSignItems({ addressBalanceSufficient: false });
        useHomeStore.getState().setTodoFilter('sign');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-quota-team',
      label: '待签名·额度不足',
      description: '团队余额不足 · 弹窗「提币额度不足」',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        patchSignItems({
          quotaCheck: 'team-balance-insufficient',
          remainingQuotaUsd: '12.00',
          quotaAlert: 'over',
        });
        useHomeStore.getState().setTodoFilter('sign');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-quota-fee',
      label: '待签名·超额服务费',
      description: '额度不足但团队余额充足 · 可继续发送',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        patchSignItems({
          quotaCheck: 'overage-fee',
          remainingQuotaUsd: '80.00',
          overageFeeUsd: '6.50',
          quotaAlert: 'over',
        });
        useHomeStore.getState().setTodoFilter('sign');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-multi',
      label: '待签名·多签',
      description: '验证通过进入发起人等待页',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        patchSignItems({ walletSignMode: 'multi', signThresholdM: 2, signThresholdN: 3 });
        useHomeStore.getState().setTodoFilter('sign');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-invite-one',
      label: '多签邀请·1笔',
      description: '顶部邀请条 · 点击直达邀请详情',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        seedMultiSignInvites(1);
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-invite-many',
      label: '多签邀请·多笔',
      description: '顶部邀请条 · 点击弹出待处理列表',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        seedMultiSignInvites(2);
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-invite-expired',
      label: '多签邀请·已过期',
      description: '点加入提示「邀请已过期」',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        seedMultiSignInvites(1, true);
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-member-left',
      label: '多签·成员离开',
      description: '等待页弹窗「签名失败」',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        patchSignItems({ walletSignMode: 'multi', signThresholdM: 2, signThresholdN: 3 });
        useShellDebugQaHomeTodoStore.getState().setMultiSignFault('member-left');
        useHomeStore.getState().setTodoFilter('sign');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-network',
      label: '多签·网络异常',
      description: '签名页失败后引导切换 MPC 网络',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        patchSignItems({ walletSignMode: 'multi', signThresholdM: 2, signThresholdN: 3 });
        useShellDebugQaHomeTodoStore.getState().setMultiSignFault('network');
        useHomeStore.getState().setTodoFilter('sign');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-callback-default',
      label: '异常回调·默认',
      description: '可查看 · 可推单/忽略 · Google 验证',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoFilter('errorCallback');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-callback-no-view',
      label: '异常回调·无查看权限',
      description: '无项目查看权限 · 异常回调为空',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoCallbackViewable(false);
        useHomeStore.getState().setTodoFilter('errorCallback');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-callback-no-operate',
      label: '异常回调·无操作权限',
      description: '可查看 · 不显示推单/忽略',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoCallbackOperable(false);
        useHomeStore.getState().setTodoFilter('errorCallback');
        shellDebugNavigateToHomeMain();
      },
    },
  ]);
}