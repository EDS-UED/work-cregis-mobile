import type { HomeTodoItem } from '@/store';

export function filterHomeTodoItemsForUser(
  items: HomeTodoItem[],
  options: { approvalOperable: boolean; accountEmail: string },
): HomeTodoItem[] {
  const email = options.accountEmail.trim().toLowerCase();
  return items.filter((item) => {
    if (item.category !== 'approval') {
      return true;
    }
    if (!options.approvalOperable) {
      return false;
    }
    if (item.approvalStatus === 'processed') {
      return false;
    }
    const approver = item.approverEmail?.trim().toLowerCase();
    return approver === email;
  });
}

export function homeTodoFilterCounts(
  items: HomeTodoItem[],
  options: { approvalOperable: boolean; accountEmail: string },
): Record<HomeTodoItem['category'], number> {
  const visible = filterHomeTodoItemsForUser(items, options);
  return {
    approval: visible.filter((item) => item.category === 'approval').length,
    sign: visible.filter((item) => item.category === 'sign').length,
    errorCallback: visible.filter((item) => item.category === 'errorCallback').length,
  };
}