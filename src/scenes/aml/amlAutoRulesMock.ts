export type AmlRuleScope = 'manualOut' | 'apiWithdraw' | 'apiDeposit';

export type AmlRuleDirection = 'inflow' | 'outflow';

export type AmlRiskControl = 'alertApprover' | 'reject';

export type AmlExceptionHandling = 'skip' | 'designated';

export type AmlRuleAlertRecipient = {
  name: string;
  email: string;
};

export type AmlRuleCoin = {
  id: string;
  /** EDS crypto `EgSymbol` name. */
  symbol: string;
  label: string;
  amount: string;
  unit: string;
};

/** 出款规则才有。人工转出看钱包，API 提币看 WaaS 项目。 */
export type AmlOutflowSettings = {
  skipAddressBook: boolean;
  skipTeamInternal: boolean;
  riskControl: AmlRiskControl;
  exceptionHandling: AmlExceptionHandling;
  /** `designated` 时写入处理人【】。 */
  exceptionHandler: string;
  inAppRecipient: AmlRuleAlertRecipient;
  emailRecipient: AmlRuleAlertRecipient;
};

export type AmlAutoRule = {
  id: string;
  nameKey: 'home.amlRuleScopeManualOut' | 'home.amlRuleScopeApiWithdraw' | 'home.amlRuleScopeApiDeposit';
  /** 规则名称。 */
  name: string;
  number: string;
  amlId: string;
  scope: AmlRuleScope;
  direction: AmlRuleDirection;
  createdAt: string;
  /** 详情「创建于」· `yyyy/MM/dd HH:mm:ss`. */
  detailCreatedAt: string;
  provider: string;
  /** 流入 Elliptic 风险分级写入【】。 */
  riskThreshold: string;
  verified: boolean;
  creator: string;
  waasProject: string;
  wallet: string;
  enabled: boolean;
  coins: AmlRuleCoin[];
  /** 流入详情的应用内通知接收人。 */
  alertRecipient: AmlRuleAlertRecipient;
  /** 流入详情的邮件通知接收人。 */
  emailRecipient: AmlRuleAlertRecipient;
  outflow?: AmlOutflowSettings;
};

const IN_APP_RECIPIENT: AmlRuleAlertRecipient = {
  name: '23邮箱预发布',
  email: '2308680448@qq.com',
};

const EMAIL_RECIPIENT: AmlRuleAlertRecipient = {
  name: '预发布99126-gai',
  email: '2308680448@qq.com',
};

function coin(
  id: string,
  symbol: string,
  label: string,
  amount: string,
  unit: string,
): AmlRuleCoin {
  return { id, symbol, label, amount, unit };
}

/** 两条流入、两条流出。前三条币种超过 3 个，用来看到展开。 */
export const AML_AUTO_RULES: AmlAutoRule[] = [
  {
    id: 'rule-001',
    nameKey: 'home.amlRuleScopeApiDeposit',
    name: 'testing rule',
    number: '001',
    amlId: 'AML1234567898765',
    scope: 'apiDeposit',
    direction: 'inflow',
    createdAt: '2026/08/03 16:48:08',
    detailCreatedAt: '2026/08/03 16:48:08',
    provider: 'Elliptic',
    riskThreshold: '1',
    verified: true,
    creator: 'Wei',
    waasProject: 'WaaS project 123',
    wallet: '',
    enabled: true,
    coins: [
      coin('btc', 'eds-btc-bitcoin', 'Bitcoin', '1', 'BTC'),
      coin('eth', 'eds-eth-ethereum', 'Ethereum', '0.5', 'ETH'),
      coin('usdt', 'eds-usdt-tether usd', 'Tether', '100', 'USDT'),
      coin('sol', 'eds-sol-solana', 'Solana', '10', 'SOL'),
      coin('ltc', 'eds-ltc-litecoin', 'Litecoin', '2', 'LTC'),
    ],
    alertRecipient: IN_APP_RECIPIENT,
    emailRecipient: EMAIL_RECIPIENT,
  },
  {
    id: 'rule-002',
    nameKey: 'home.amlRuleScopeApiDeposit',
    name: 'testing rule',
    number: '002',
    amlId: 'AML1234567898766',
    scope: 'apiDeposit',
    direction: 'inflow',
    createdAt: '2026/06/15 16:41:12',
    detailCreatedAt: '2025/07/09 14:08:04',
    provider: 'Chainalysis',
    riskThreshold: '1',
    verified: true,
    creator: '预发布99126-gai',
    waasProject: 'new project',
    wallet: '',
    enabled: false,
    coins: [
      coin('btc', 'eds-btc-bitcoin', 'Bitcoin', '2', 'BTC'),
      coin('bnb', 'eds-bnb-binance coin', 'BNB Smart Chain Testnet', '1', 'BNB'),
      coin('avax', 'eds-avax-avalanche', 'Avalanche', '20', 'AVAX'),
      coin('ton', 'eds-ton-toncoin', 'Toncoin', '50', 'TON'),
    ],
    alertRecipient: IN_APP_RECIPIENT,
    emailRecipient: EMAIL_RECIPIENT,
  },
  {
    id: 'rule-003',
    nameKey: 'home.amlRuleScopeManualOut',
    name: 'testing rule',
    number: '003',
    amlId: 'AML1234567898767',
    scope: 'manualOut',
    direction: 'outflow',
    createdAt: '2026/04/14 10:08:32',
    detailCreatedAt: '2026/04/14 10:08:32',
    provider: 'Elliptic',
    riskThreshold: '1',
    verified: false,
    creator: 'Wei',
    waasProject: '',
    wallet: 'Pixel Studio Pr.',
    enabled: true,
    coins: [
      coin('eth', 'eds-eth-ethereum', 'Ethereum', '1', 'ETH'),
      coin('usdt', 'eds-usdt-tether usd', 'Tether', '500', 'USDT'),
      coin('hype', 'eds-hype-hyperliquid', 'Hyperliquid', '3', 'HYPE'),
      coin('bch', 'eds-bch-bitcoin cash', 'Bitcoin Cash', '0.2', 'BCH'),
    ],
    alertRecipient: IN_APP_RECIPIENT,
    emailRecipient: EMAIL_RECIPIENT,
    outflow: {
      skipAddressBook: true,
      skipTeamInternal: false,
      riskControl: 'alertApprover',
      exceptionHandling: 'skip',
      exceptionHandler: '',
      inAppRecipient: IN_APP_RECIPIENT,
      emailRecipient: EMAIL_RECIPIENT,
    },
  },
  {
    id: 'rule-004',
    nameKey: 'home.amlRuleScopeApiWithdraw',
    name: 'testing rule',
    number: '004',
    amlId: 'AML1234567898768',
    scope: 'apiWithdraw',
    direction: 'outflow',
    createdAt: '2026/03/02 09:15:20',
    detailCreatedAt: '2026/03/02 09:15:20',
    provider: 'Chainalysis',
    riskThreshold: '1',
    verified: false,
    creator: '预发布99126-gai',
    waasProject: 'new project1128',
    wallet: '',
    enabled: false,
    coins: [
      coin('btc', 'eds-btc-bitcoin', 'Bitcoin', '0.1', 'BTC'),
      coin('sol', 'eds-sol-solana', 'Solana', '8', 'SOL'),
      coin('usdt', 'eds-usdt-tether usd', 'Tether', '200', 'USDT'),
    ],
    alertRecipient: IN_APP_RECIPIENT,
    emailRecipient: EMAIL_RECIPIENT,
    outflow: {
      skipAddressBook: false,
      skipTeamInternal: true,
      riskControl: 'reject',
      exceptionHandling: 'designated',
      exceptionHandler: 'Wei',
      inAppRecipient: IN_APP_RECIPIENT,
      emailRecipient: EMAIL_RECIPIENT,
    },
  },
];
