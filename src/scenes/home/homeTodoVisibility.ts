import type { HomeTodoItem } from '@/store';

export type HomeTodoVisibilityOptions = {
  approvalOperable: boolean;
  signOperable: boolean;
  callbackViewable: boolean;
  accountEmail: string;
};

export function filterHomeTodoItemsForUser(
  items: HomeTodoItem[],
  options: HomeTodoVisibilityOptions,
): HomeTodoItem[] {
  const email = options.accountEmail.trim().toLowerCase();
  return items.filter((item) => {
    if (item.category === 'approval') {
      if (!options.approvalOperable) {
        return false;
      }
      if (item.approvalStatus === 'processed') {
        return false;
      }
      const approver = item.approverEmail?.trim().toLowerCase();
      return approver === email;
    }
    if (item.category === 'sign') {
      if (!options.signOperable) {
        return false;
      }
      if (item.signStatus === 'processed') {
        return false;
      }
      const signer = item.signerEmail?.trim().toLowerCase();
      return !signer || signer === email;
    }
    if (item.category === 'errorCallback') {
      return options.callbackViewable;
    }
    return true;
  });
}

export function homeTodoFilterCounts(
  items: HomeTodoItem[],
  options: HomeTodoVisibilityOptions,
): Record<HomeTodoItem['category'], number> {
  const visible = filterHomeTodoItemsForUser(items, options);
  return {
    approval: visible.filter((item) => item.category === 'approval').length,
    sign: visible.filter((item) => item.category === 'sign').length,
    errorCallback: visible.filter((item) => item.category === 'errorCallback').length,
  };
}