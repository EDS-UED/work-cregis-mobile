import {
  AML_QUERY_RECORDS,
  amlQueryDisplayedRisk,
  type AmlQueryRecord,
  type AmlRiskRating,
} from '@/scenes/aml/amlQueryRecordsMock';

export type AmlQueryDetailLayout = 'funds' | 'address' | 'exception';

export type AmlRiskSliceTone = 'danger' | 'warning' | 'neutral';

export type AmlRiskSlice = {
  id: string;
  label: string;
  percent: number;
  tone: AmlRiskSliceTone;
};

export type AmlQueryComposition = {
  direction: 'single' | 'in' | 'out';
  slices: AmlRiskSlice[];
};

export type AmlCounterparty = {
  id: string;
  entity: string;
  tag: string;
  exposure: 'direct' | 'indirect';
  amountUsd: string;
  contribution: string;
};

export type AmlQueryWorkflowStep = {
  id: string;
  kind: 'query' | 'review';
  name: string;
  time: string;
  result?: Exclude<AmlRiskRating, 'exception'>;
};

export type AmlQueryDetail = {
  recordId: string;
  layout: AmlQueryDetailLayout;
  entity: string;
  tag: string;
  provider: string;
  finalRisk: AmlRiskRating;
  providerScore: string;
  /** 手动为服务商默认标准，自动为规则名称。 */
  ruleName: string;
  composition: AmlQueryComposition[];
  counterparties: AmlCounterparty[];
  sender?: string;
  receiver?: string;
  txHash?: string;
  amount?: string;
  currency?: string;
  network?: string;
  address?: string;
  ticket?: string;
  workflow: AmlQueryWorkflowStep[];
};

const SANCTIONED: AmlRiskSlice = {
  id: 'sanctioned',
  label: 'Sanctioned, CSAM & TF',
  percent: 20,
  tone: 'danger',
};

const ILLICIT: AmlRiskSlice = {
  id: 'illicit',
  label: 'Illicit Activity',
  percent: 15,
  tone: 'warning',
};

const REST: AmlRiskSlice = {
  id: 'rest',
  label: '',
  percent: 65,
  tone: 'neutral',
};

function party(
  id: string,
  entity: string,
  tag: string,
  exposure: 'direct' | 'indirect',
  amountUsd: string,
  contribution: string,
): AmlCounterparty {
  return { id, entity, tag, exposure, amountUsd, contribution };
}

/** 三种查询结果。前三条列表记录分别对应这三份详情。 */
export const AML_QUERY_DETAILS: Record<string, AmlQueryDetail> = {
  'aml-detail-collect': {
    recordId: 'aml-detail-collect',
    layout: 'funds',
    entity: 'GTCFX.com',
    tag: 'Exchange',
    provider: 'Elliptic',
    finalRisk: 'safe',
    providerScore: '3.5/10',
    ruleName: 'No.1 Risk Control',
    composition: [
      {
        direction: 'single',
        slices: [
          { id: 'auto-sanctioned', label: 'Sanctioned, CSAM & TF', percent: 6, tone: 'danger' },
          { id: 'auto-illicit', label: 'Illicit Activity', percent: 11, tone: 'warning' },
          { id: 'auto-rest', label: '', percent: 83, tone: 'neutral' },
        ],
      },
    ],
    counterparties: [
      party('c1', 'USDT Blacklisted Address', 'Blacklisted', 'direct', '2,774.43', '0.24%'),
      party('c2', 'GTCFX Settlement Hot Wallet', 'Exchange', 'indirect', '1,120.00', '0.10%'),
    ],
    sender: 'TCBxFXLkKV1XPoVQyUns72v54n3FQJToTc',
    receiver: 'TSWk56JX6Lne0RR1WfqHhu1kTcLHx3LDESy',
    txHash: '12efF41dc5417Feda1a141b18314657fbbe2d3c197478758c62d83075154ac6',
    amount: '4,998.1',
    currency: 'USDT',
    workflow: [
      {
        id: 'q',
        kind: 'query',
        name: '自动规则 No.1 Risk Control',
        time: '2026/08/03 16:48:08',
      },
      {
        id: 'r',
        kind: 'review',
        name: 'Reviewer',
        time: '2026/08/03 16:58:12',
        result: 'safe',
      },
    ],
  },
  'aml-detail-address': {
    recordId: 'aml-detail-address',
    layout: 'address',
    entity: 'Binance',
    tag: 'Exchange',
    provider: 'Chainalysis',
    finalRisk: 'high',
    providerScore: 'HIGH',
    ruleName: '',
    composition: [{ direction: 'single', slices: [SANCTIONED, ILLICIT, REST] }],
    counterparties: [
      party('a1', 'Binance Hot Wallet', 'Exchange', 'direct', '8,200.00', '18.40%'),
      party('a2', 'Tornado Cash', 'Mixer', 'indirect', '3,410.12', '7.60%'),
      party('a3', 'OKX Deposit', 'Exchange', 'direct', '2,005.00', '4.50%'),
      party('a4', 'Unknown Wallet', 'Unidentified', 'indirect', '980.40', '2.20%'),
      party('a5', 'Huobi Cold', 'Exchange', 'direct', '640.00', '1.40%'),
      party('a6', 'Sanctioned Service', 'Sanctioned', 'indirect', '210.55', '0.47%'),
    ],
    network: 'TRON',
    address: 'TYh8cnWN5v1Wv9RgJdjbUG1KC447iG4Ab3',
    workflow: [
      { id: 'q', kind: 'query', name: 'Wei', time: '2026/12/01 15:20:00' },
      { id: 'r', kind: 'review', name: 'Reviewer', time: '2026/12/01 15:42:18', result: 'high' },
    ],
  },
  'aml-detail-exception': {
    recordId: 'aml-detail-exception',
    layout: 'exception',
    entity: 'NA',
    tag: '',
    provider: 'Elliptic',
    finalRisk: 'exception',
    providerScore: '--',
    ruleName: 'No.1 Risk Control',
    composition: [],
    counterparties: [],
    network: 'TRON',
    address: 'TXETnyckJE9oWvMeuy8McTQ8F64a2jNxKdg',
    ticket: 'COL-20261201-014',
    workflow: [
      {
        id: 'q',
        kind: 'query',
        name: '自动规则 No.1 Risk Control',
        time: '2026/12/01 14:05:12',
      },
    ],
  },
};

const AUTO_RULE_NAME = 'No.1 Risk Control';

const ENTITY_PRESETS = [
  ['Binance', 'Exchange'],
  ['OKX', 'Exchange'],
  ['Huobi', 'Exchange'],
  ['Unknown Wallet', 'Unidentified'],
] as const;

function slicesFor(seed: number, direction: 'single' | 'in' | 'out'): AmlRiskSlice[] {
  const danger = direction === 'out' ? 4 + (seed % 6) : 18 + (seed % 12);
  const warning = direction === 'out' ? 3 + (seed % 4) : 7 + (seed % 6);
  return [
    {
      id: `${direction}-sanctioned`,
      label: 'Sanctioned, CSAM & TF',
      percent: danger,
      tone: 'danger',
    },
    {
      id: `${direction}-illicit`,
      label: 'Illicit Activity',
      percent: warning,
      tone: 'warning',
    },
    {
      id: `${direction}-rest`,
      label: '',
      percent: 100 - danger - warning,
      tone: 'neutral',
    },
  ];
}

function providerScore(record: AmlQueryRecord): string {
  if (record.riskRating === 'exception') return '--';
  if (record.provider === 'Elliptic') {
    if (record.riskRating === 'high') return '8.0/10';
    if (record.riskRating === 'medium') return '3.5/10';
    return '1.2/10';
  }
  if (record.riskRating === 'high') return 'HIGH';
  if (record.riskRating === 'medium') return 'MEDIUM';
  return 'LOW';
}

function reviewTime(time: string): string {
  return time.replace(/:(\d{2}):(\d{2})$/, (_, minute: string, second: string) => {
    const next = (Number(minute) + 12) % 60;
    return `:${String(next).padStart(2, '0')}:${second}`;
  });
}

/** 列表行没有手写详情时，按手动 / 自动生成一份不同的结果。 */
export function buildAmlQueryDetail(record: AmlQueryRecord): AmlQueryDetail {
  const auto = record.queryType === 'auto';
  const exception = record.riskRating === 'exception';
  const address = record.targetKind === 'address';
  const seed = [...record.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const [entity, tag] = exception
    ? (['NA', ''] as const)
    : ENTITY_PRESETS[seed % ENTITY_PRESETS.length];
  const ruleName = auto ? AUTO_RULE_NAME : '';
  const querier = auto ? `自动规则 ${AUTO_RULE_NAME}` : record.operator;
  const finalRisk = exception ? 'exception' : amlQueryDisplayedRisk(record);
  const workflow: AmlQueryWorkflowStep[] = [
    { id: 'q', kind: 'query', name: querier, time: record.time },
  ];
  if (!exception && record.manualReview && record.reviewedRating && record.reviewedRating !== 'exception') {
    workflow.push({
      id: 'r',
      kind: 'review',
      name: 'Reviewer',
      time: reviewTime(record.time),
      result: record.reviewedRating,
    });
  }

  if (exception) {
    return {
      recordId: record.id,
      layout: 'exception',
      entity,
      tag,
      provider: record.provider,
      finalRisk,
      providerScore: '--',
      ruleName,
      composition: [],
      counterparties: [],
      network: record.network,
      address: record.target,
      ticket: `COL-${record.time.slice(0, 10).replace(/[/-]/g, '')}-014`,
      workflow,
    };
  }

  const composition: AmlQueryComposition[] =
    auto && address
      ? [
          { direction: 'in', slices: slicesFor(seed, 'in') },
          { direction: 'out', slices: slicesFor(seed + 5, 'out') },
        ]
      : [{ direction: 'single', slices: slicesFor(seed, 'single') }];

  return {
    recordId: record.id,
    layout: address ? 'address' : 'funds',
    entity,
    tag,
    provider: record.provider,
    finalRisk,
    providerScore: providerScore(record),
    ruleName,
    composition,
    counterparties: [
      party('p1', 'USDT Blacklisted Address', 'Blacklisted', 'direct', '2,774.43', '0.24%'),
      party('p2', 'GTCFX Settlement Hot Wallet', 'Exchange', 'indirect', '1,120.00', '0.10%'),
    ],
    sender: address ? undefined : 'TCBxFXLkKV1XPoVQyUns72v54n3FQJToTc',
    receiver: address ? undefined : 'TSWk56JX6Lne0RR1WfqHhu1kTcLHx3LDESy',
    txHash: address ? undefined : record.target,
    amount: auto && !address ? '4,998.1' : undefined,
    currency: auto && !address ? record.currency : undefined,
    network: address ? record.network : undefined,
    address: address ? record.target : undefined,
    ticket: auto && address ? `COL-${record.time.slice(0, 10).replace(/[/-]/g, '')}-008` : undefined,
    workflow,
  };
}

export function resolveAmlQueryDetail(recordId: string): AmlQueryDetail | null {
  const preset = AML_QUERY_DETAILS[recordId];
  if (preset) return preset;
  const record = AML_QUERY_RECORDS.find((item) => item.id === recordId);
  return record ? buildAmlQueryDetail(record) : null;
}
