export type ShellDebugScenario = {
  id: string;
  label: string;
  description?: string;
  /** 业务页 Key（`readShellDebugPageKey`），或 `*` 表示通用态。 */
  pageKey: string | '*';
  apply: () => void | Promise<void>;
};

const scenarios: ShellDebugScenario[] = [];

export function registerShellDebugScenarios(items: ShellDebugScenario[]) {
  for (const item of items) {
    const index = scenarios.findIndex((entry) => entry.id === item.id);
    if (index >= 0) {
      scenarios[index] = item;
    } else {
      scenarios.push(item);
    }
  }
}

export function listShellDebugCommonScenarios(): ShellDebugScenario[] {
  const seen = new Set<string>();
  return scenarios.filter((item) => {
    if (item.pageKey !== '*' || seen.has(item.id)) {
      return false;
    }
    seen.add(item.id);
    return true;
  });
}

export function listShellDebugBusinessScenariosForRoute(routeName: string): ShellDebugScenario[] {
  const seen = new Set<string>();
  return scenarios.filter((item) => {
    if (item.pageKey !== routeName || seen.has(item.id)) {
      return false;
    }
    seen.add(item.id);
    return true;
  });
}