export type AmlQueryType = 'manual' | 'auto';

export type AmlRiskRating = 'safe' | 'medium' | 'high' | 'exception';

export type AmlQueryTargetKind = 'address' | 'transaction';

export type AmlQueryRecord = {
  id: string;
  targetKind: AmlQueryTargetKind;
  /** 查询目标 · 地址或交易哈希。 */
  target: string;
  /** 地址查询显示的网络。 */
  network: string;
  /** 交易查询显示的币种。 */
  currency: string;
  operator: string;
  /** `yyyy/MM/dd HH:mm:ss`。列表经 `formatMobileDateTime` 展示。 */
  time: string;
  queryType: AmlQueryType;
  provider: string;
  /** 机审评级。无人工审核时作为最终评级。 */
  riskRating: AmlRiskRating;
  manualReview: boolean;
  /** 有人工审核时，列表显示这一档。 */
  reviewedRating?: AmlRiskRating;
  /** 已处理的记录在风险评级筛选中归入「已处理」。 */
  handled?: boolean;
};

/** 列表最终评级 · 有人工审核时用审核后的评级。 */
export function amlQueryDisplayedRisk(record: AmlQueryRecord): AmlRiskRating {
  if (record.manualReview && record.reviewedRating) return record.reviewedRating;
  return record.riskRating;
}

export type AmlRiskFilter = AmlRiskRating | 'handled';

/** 风险评级筛选归类。 */
export function amlQueryRiskFilter(record: AmlQueryRecord): AmlRiskFilter {
  return record.handled ? 'handled' : amlQueryDisplayedRisk(record);
}

/** 查询记录样例 · 地址看网络，交易看币种；部分记录的审核评级与机审不同。 */
export const AML_QUERY_RECORDS: AmlQueryRecord[] = [
  {
    id: 'aml-detail-collect',
    targetKind: 'transaction',
    target: '12efF41dc5417Feda1a141b18314657fbbe2d3c197478758c62d83075154ac6',
    network: '',
    currency: 'USDT',
    operator: '自动规则 No.1 Risk Control',
    time: '2026/12/01 16:48:08',
    queryType: 'auto',
    provider: 'Elliptic',
    riskRating: 'high',
    manualReview: true,
    reviewedRating: 'safe',
  },
  {
    id: 'aml-detail-address',
    targetKind: 'address',
    target: 'TYh8cnWN5v1Wv9RgJdjbUG1KC447iG4Ab3',
    network: 'TRON',
    currency: '',
    operator: 'Wei',
    time: '2026/12/01 15:20:00',
    queryType: 'manual',
    provider: 'Chainalysis',
    riskRating: 'medium',
    manualReview: true,
    reviewedRating: 'high',
  },
  {
    id: 'aml-detail-exception',
    targetKind: 'address',
    target: 'TXETnyckJE9oWvMeuy8McTQ8F64a2jNxKdg',
    network: 'TRON',
    currency: '',
    operator: '自动规则 No.1 Risk Control',
    time: '2026/12/01 14:05:12',
    queryType: 'auto',
    provider: 'Elliptic',
    riskRating: 'exception',
    manualReview: false,
  },
  {
    id: 'aml-1',
    targetKind: 'address',
    target: 'TXH6cnWN5v1Wv9RgJdjbUG1KC447iG4Vu8',
    network: 'TRON',
    currency: '',
    operator: 'Wei',
    time: '2026/08/03 16:48:08',
    queryType: 'manual',
    provider: 'Elliptic',
    riskRating: 'medium',
    manualReview: true,
    reviewedRating: 'safe',
  },
  {
    id: 'aml-2',
    targetKind: 'address',
    target: 'TXETnyckJE9oWvMeuy8McTQ8F64a2jNxKdg',
    network: 'TRON',
    currency: '',
    operator: 'Wei',
    time: '2026/06/15 16:41:12',
    queryType: 'auto',
    provider: 'Chainalysis',
    riskRating: 'medium',
    manualReview: false,
  },
  {
    id: 'aml-3',
    targetKind: 'transaction',
    target: '0x8f3ac21d9b77e4a1c0d55e91ab34f208c21d',
    network: '',
    currency: 'BTC',
    operator: 'T_tester',
    time: '2026/04/14 10:08:32',
    queryType: 'manual',
    provider: 'Elliptic',
    riskRating: 'high',
    manualReview: true,
    reviewedRating: 'safe',
  },
  {
    id: 'aml-4',
    targetKind: 'address',
    target: '0xfe74eef24cbd7fc2760045d3866730ffb5',
    network: 'BNB Smart Chain',
    currency: '',
    operator: 'Wei',
    time: '2026/04/14 09:26:27',
    queryType: 'auto',
    provider: 'Elliptic',
    riskRating: 'safe',
    manualReview: false,
  },
  {
    id: 'aml-5',
    targetKind: 'transaction',
    target: '0xb905b48f7d5c05bc09b9644df14bba7d3aa1',
    network: '',
    currency: 'USDT',
    operator: 'Wei',
    time: '2026/04/13 17:40:24',
    queryType: 'manual',
    provider: 'Chainalysis',
    riskRating: 'safe',
    manualReview: true,
    reviewedRating: 'high',
  },
  {
    id: 'aml-6',
    targetKind: 'address',
    target: 'TYh8cnWN5v1Wv9RgJdjbUG1KC447iG4Ab3',
    network: 'TRON',
    currency: '',
    operator: 'T_tester',
    time: '2026/04/10 14:15:02',
    queryType: 'auto',
    provider: 'Elliptic',
    riskRating: 'high',
    manualReview: false,
  },
  {
    id: 'aml-7',
    targetKind: 'transaction',
    target: '0xa14c88eef24cbd7fc2760045d3866730aa91',
    network: '',
    currency: 'ETH',
    operator: 'Wei',
    time: '2026/03/28 09:12:44',
    queryType: 'manual',
    provider: 'Chainalysis',
    riskRating: 'medium',
    manualReview: true,
    reviewedRating: 'medium',
    handled: true,
  },
  {
    id: 'aml-8',
    targetKind: 'address',
    target: 'TQeTnyckJE9oWvMeuy8McTQ8F64a2jNxK1',
    network: 'TRON',
    currency: '',
    operator: 'Wei',
    time: '2026/03/02 18:05:19',
    queryType: 'auto',
    provider: 'Chainalysis',
    riskRating: 'medium',
    manualReview: false,
  },
  {
    id: 'aml-9',
    targetKind: 'address',
    target: '0x11e74eef24cbd7fc2760045d3866730cc2',
    network: 'BNB Smart Chain',
    currency: '',
    operator: 'Wei',
    time: '2026/02/17 11:33:08',
    queryType: 'manual',
    provider: 'Elliptic',
    riskRating: 'high',
    manualReview: false,
  },
  {
    id: 'aml-10',
    targetKind: 'transaction',
    target: '0x44c19eef24cbd7fc2760045d3866730bb8',
    network: '',
    currency: 'BTC',
    operator: 'T_tester',
    time: '2026/01/09 08:21:55',
    queryType: 'auto',
    provider: 'Chainalysis',
    riskRating: 'safe',
    manualReview: false,
  },
];
