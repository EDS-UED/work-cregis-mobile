import type { TFunction } from 'i18next';

const MPC_NETWORK_LABEL_KEY: Record<string, string> = {
  default: 'profile.mpcNodeDefault',
  Default: 'profile.mpcNodeDefault',
  'asia-east': 'profile.mpcNodeAsiaEast',
  'Asia East': 'profile.mpcNodeAsiaEast',
  'middle-east': 'profile.mpcNodeMiddleEast',
  'Middle East': 'profile.mpcNodeMiddleEast',
  unavailable: 'profile.mpcNodeUnavailable',
  NotAvailable: 'profile.mpcNodeUnavailable',
};

/** MPC 节点 id / 历史英文名 → 当前语言文案。 */
export function mpcNetworkLabel(value: string, t: TFunction): string {
  const key = MPC_NETWORK_LABEL_KEY[value];
  return key ? t(key) : value;
}
