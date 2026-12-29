import { DevSettings } from 'react-native';

import { registerShellDebugScenarios } from '@/dev/shell-debug/shellDebugScenarioRegistry';
import { shellDebugNavigateToHomeMain } from '@/dev/shell-debug/shellDebugNavigateToHome';
import { useShellDebugQaAddressBookStore } from '@/dev/shell-debug/useShellDebugQaAddressBookStore';
import { useShellDebugQaAmlStore } from '@/dev/shell-debug/useShellDebugQaAmlStore';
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
      description: '待办空状态',
      pageKey: '*',
      apply: () => {
        setHomePreview('empty');
        shellDebugNavigateToHomeMain();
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
        useShellDebugQaAmlStore.getState().clear();
        useShellDebugQaAddressBookStore.getState().clear();
        DevSettings.reload();
      },
    },
    {
      id: 'qa:address-book-empty',
      label: '空畫面',
      description: '白名单 / 黑名单空状态',
      pageKey: 'Whitelist',
      apply: () => {
        useShellDebugQaAddressBookStore.getState().showEmpty();
      },
    },
    {
      id: 'qa:aml-empty-home',
      label: '空數據',
      description: 'AML 列表空状态',
      pageKey: 'HomeMain',
      apply: () => {
        useShellDebugQaAmlStore.getState().setEmpty(true);
      },
    },
    {
      id: 'qa:aml-empty-team',
      label: '空數據',
      description: 'AML 列表空状态',
      pageKey: 'TeamCenter',
      apply: () => {
        useShellDebugQaAmlStore.getState().setEmpty(true);
      },
    },
    {
      id: 'qa:aml-empty-query-records',
      label: '空數據',
      description: 'AML 列表空状态',
      pageKey: 'AmlQueryRecords',
      apply: () => {
        useShellDebugQaAmlStore.getState().setEmpty(true);
      },
    },
    {
      id: 'qa:aml-empty-auto-rules',
      label: '空數據',
      description: 'AML 列表空状态',
      pageKey: 'AmlAutoRules',
      apply: () => {
        useShellDebugQaAmlStore.getState().setEmpty(true);
      },
    },
    {
      id: 'qa:home-todo-approval-default',
      label: '审批（有权限·2条）',
      description: '当前账号可审批',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoApprovalOperable(true);
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-approval-denied',
      label: '审批（无权限）',
      description: '列表无待审批',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoApprovalOperable(false);
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-verify-success',
      label: '审批（验证·成功）',
      description: '通过后 StatusCard',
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
      label: '审批（验证·已处理）',
      description: '通过后提示已处理',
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
      label: '签名（默认）',
      description: '单签 · 校验通过',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoFilter('sign');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-denied',
      label: '签名（无权限）',
      description: '列表无待签名',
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
      label: '签名（已处理）',
      description: '点签名为已处理',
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
      label: '签名（未导入分片）',
      description: '弹分片引导',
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
      label: '签名（黑名单）',
      description: '建议驳回',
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
      label: '签名（余额不足）',
      description: 'Toast 余额不足',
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
      label: '签名（额度不足）',
      description: '弹额度不足',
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
      label: '签名（超额服务费）',
      description: '可继续发送',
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
      label: '签名（多签）',
      description: '进等待页',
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
      label: '签名（邀请·1笔）',
      description: '条进详情',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        seedMultiSignInvites(1);
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-invite-many',
      label: '签名（邀请·多笔）',
      description: '条进列表',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        seedMultiSignInvites(2);
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-invite-expired',
      label: '签名（邀请·过期）',
      description: '加入已过期',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        seedMultiSignInvites(1, true);
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-sign-member-left',
      label: '签名（成员离开）',
      description: '等待页签名失败',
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
      label: '签名（网络异常）',
      description: '引导切 MPC 网络',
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
      label: '回调（默认）',
      description: '可推单/忽略',
      pageKey: 'HomeMain',
      apply: () => {
        resetHomeTodoQa();
        useHomeStore.getState().setTodoFilter('errorCallback');
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-callback-no-view',
      label: '回调（无查看）',
      description: '列表为空',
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
      label: '回调（无操作）',
      description: '无推单/忽略',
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