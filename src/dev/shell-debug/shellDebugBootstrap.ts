import { DevSettings } from 'react-native';

import { registerShellDebugScenarios } from '@/dev/shell-debug/shellDebugScenarioRegistry';
import { shellDebugNavigateToHomeMain } from '@/dev/shell-debug/shellDebugNavigateToHome';
import { useShellDebugQaHomePreviewStore } from '@/dev/shell-debug/useShellDebugQaHomePreviewStore';
import { useShellDebugQaHomeTodoStore } from '@/dev/shell-debug/useShellDebugQaHomeTodoStore';
import { useHomeStore } from '@/store';

let bootstrapped = false;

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
        useShellDebugQaHomePreviewStore.getState().setMode('off');
        useShellDebugQaHomeTodoStore.getState().clear();
        useHomeStore.getState().setTodoApprovalOperable(true);
        useHomeStore.getState().resetTodoItemsSeed();
        shellDebugNavigateToHomeMain();
      },
    },
    {
      id: 'qa:home-todo-approval-denied',
      label: '待审批·无权限',
      description: '无审批操作权限 · 不展示待审批数据',
      pageKey: 'HomeMain',
      apply: () => {
        useShellDebugQaHomePreviewStore.getState().setMode('off');
        useShellDebugQaHomeTodoStore.getState().clear();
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
        useShellDebugQaHomePreviewStore.getState().setMode('off');
        useHomeStore.getState().setTodoApprovalOperable(true);
        useHomeStore.getState().resetTodoItemsSeed();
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
        useShellDebugQaHomePreviewStore.getState().setMode('off');
        useHomeStore.getState().setTodoApprovalOperable(true);
        useHomeStore.getState().resetTodoItemsSeed();
        useShellDebugQaHomeTodoStore.getState().setVerifyOutcome('already-processed');
        shellDebugNavigateToHomeMain();
      },
    },
  ]);
}