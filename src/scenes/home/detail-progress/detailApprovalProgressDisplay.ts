import { formatMobileDateTime } from '@/utils/formatMobileDateTime';

import type { ProgressStatusTag } from './detailApprovalProgress.types';

/** 审批进度时间 · `UTC±…` 前缀剥掉后统一 `yyyy/MM/dd HH:mm:ss`（§4.4）。 */
export function formatProgressAtDisplay(raw: string, fallback = ''): string {
  const trimmed = raw.trim();
  const utcMatch = trimmed.match(/^UTC[+-]\d{2}:\d{2}\s+(.+)$/);
  const body = (utcMatch ? utcMatch[1]! : trimmed).trim();
  const source = body || fallback.trim();
  if (!source) {
    return '';
  }
  return formatMobileDateTime(source);
}

export function progressStatusLabelKey(statusLabel: string): string {
  const label = statusLabel.trim();
  if (label === 'Approval Passed') return 'Approval Passed';
  if (label === 'Pending Approval' || label === 'approving') return 'Pending Approval';
  if (label === 'Approval Reject') return 'Approval Reject';
  if (label === 'Signed' || label === 'Signature Passed') return 'Signature Passed';
  if (label === 'Signature Reject') return 'Signature Reject';
  return label;
}

export function resolveProgressStatusTag(statusLabel: string): ProgressStatusTag {
  if (
    statusLabel === 'Approval Passed'
    || statusLabel === 'Signed'
    || statusLabel === 'Signature Passed'
  ) {
    return 'success';
  }
  if (
    statusLabel === 'Pending Approval'
    || statusLabel === 'approving'
    || statusLabel === 'Waiting for signature'
  ) {
    return 'warning';
  }
  if (statusLabel === 'Pending Signature') return 'ready';
  if (
    statusLabel === 'Approval Reject'
    || statusLabel === 'Signature Reject'
    || statusLabel === 'Failed'
  ) {
    return 'danger';
  }
  if (
    statusLabel === 'Withdrawn'
    || statusLabel === 'Canceled'
    || statusLabel === 'Expired'
  ) {
    return 'invalid';
  }
  return 'ready';
}

export function isProgressStepCompleted(statusLabel: string): boolean {
  return (
    statusLabel === 'Approval Passed'
    || statusLabel === 'Signed'
    || statusLabel === 'Signature Passed'
  );
}
