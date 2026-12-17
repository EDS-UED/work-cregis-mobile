import { DevSettings } from 'react-native';

import { registerShellDebugScenarios } from '@/dev/shell-debug/shellDebugScenarioRegistry';
import { shellDebugNavigateToHomeMain } from '@/dev/shell-debug/shellDebugNavigateToHome';
import { useShellDebugQaHomePreviewStore } from '@/dev/shell-debug/useShellDebugQaHomePreviewStore';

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
      description: '首屏无列表数据 · 标准空状态',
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
        DevSettings.reload();
      },
    },
  ]);
}