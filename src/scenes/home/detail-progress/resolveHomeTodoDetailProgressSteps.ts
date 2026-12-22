import type { BuildDetailApprovalProgressOptions } from './buildDetailApprovalProgressSteps';
import { buildDetailApprovalProgressSteps } from './buildDetailApprovalProgressSteps';
import type { DetailApprovalProgressStep } from './detailApprovalProgress.types';
import { resolveHomeTodoDetailProgressInput } from './homeTodoDetailProgressSeed';
import type { HomeTodoItem } from '@/store';

function resolveBuildOptions(item: HomeTodoItem): BuildDetailApprovalProgressOptions {
  if (item.category === 'approval') {
    return {
      viewMode: 'workflow',
      applyFirstApprovalNodePendingDemo: true,
      allowDemoApprovalRemarks: true,
    };
  }
  if (item.category === 'sign') {
    return {
      viewMode: 'workflow',
      allowDemoApprovalRemarks: true,
    };
  }
  return { viewMode: 'workflow' };
}

/** 待办详情展开区 · 审批进度（与 Desktop `buildDetailApprovalProgressSteps` 同源）。 */
export function resolveHomeTodoDetailProgressSteps(
  item: HomeTodoItem,
): DetailApprovalProgressStep[] {
  const input = resolveHomeTodoDetailProgressInput(item);
  if (!input) {
    return [];
  }
  return buildDetailApprovalProgressSteps(input, resolveBuildOptions(item));
}