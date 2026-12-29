import { isShellDebugEnabled } from '@/dev/shell-debug/shellDebugEnabled';
import { useShellDebugQaHomeTodoStore } from '@/dev/shell-debug/useShellDebugQaHomeTodoStore';
import { resolveHomeTodoReceiverAnomaly } from '@/scenes/home/homeTodoReceiverAnomaly';
import type { HomeTodoItem } from '@/store';
import { useHomeStore } from '@/store';

export type HomeTodoSignGate =
  | { kind: 'processed' }
  | { kind: 'shard' }
  | { kind: 'blacklist' }
  | { kind: 'receiver-anomaly' }
  | { kind: 'balance' }
  | { kind: 'quota-team'; remainingUsd: string }
  | { kind: 'quota-fee'; remainingUsd: string; feeUsd: string }
  | { kind: 'verify-single' }
  | { kind: 'verify-multi' };

export function isHomeTodoProcessed(item: HomeTodoItem | null, items: HomeTodoItem[]): boolean {
  if (isShellDebugEnabled() && useShellDebugQaHomeTodoStore.getState().verifyOutcome === 'already-processed') {
    return true;
  }
  if (!item) {
    return true;
  }
  const fresh = items.find((entry) => entry.id === item.id);
  if (!fresh) {
    return true;
  }
  if (fresh.category === 'sign') {
    return fresh.signStatus === 'processed';
  }
  if (fresh.category === 'approval') {
    return fresh.approvalStatus === 'processed';
  }
  return false;
}

/** 签名按钮校验链 · 默认种子全部通过，异常由 QA 改 store / 条目字段。 */
export function resolveHomeTodoSignGate(
  item: HomeTodoItem,
  options: { receiverRiskAcknowledged?: boolean } = {},
): HomeTodoSignGate {
  const home = useHomeStore.getState();
  const items = home.todoItems;
  if (isHomeTodoProcessed(item, items)) {
    return { kind: 'processed' };
  }
  const fresh = items.find((entry) => entry.id === item.id) ?? item;
  const shardImported = fresh.shardImported ?? home.walletShardImported;
  if (!shardImported) {
    return { kind: 'shard' };
  }
  if (fresh.recipientBlacklisted) {
    return { kind: 'blacklist' };
  }
  if (!options.receiverRiskAcknowledged && resolveHomeTodoReceiverAnomaly(fresh)?.intercept) {
    return { kind: 'receiver-anomaly' };
  }
  if (fresh.addressBalanceSufficient === false) {
    return { kind: 'balance' };
  }
  if (fresh.quotaCheck === 'team-balance-insufficient') {
    return { kind: 'quota-team', remainingUsd: fresh.remainingQuotaUsd ?? '0' };
  }
  if (fresh.quotaCheck === 'overage-fee') {
    return {
      kind: 'quota-fee',
      remainingUsd: fresh.remainingQuotaUsd ?? '0',
      feeUsd: fresh.overageFeeUsd ?? '0',
    };
  }
  if (fresh.walletSignMode === 'multi') {
    return { kind: 'verify-multi' };
  }
  return { kind: 'verify-single' };
}