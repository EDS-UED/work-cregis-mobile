import type { HomeTodoItem } from '@/store/useHomeStore';
import {
  formatDisplayCryptoAmount,
  formatDisplayFiatAmount,
  formatTrimmedAmount,
  formatTrimmedFiatAmount,
} from '@/utils/formatTrimmedAmount';

const DEFAULT_MINER_FEE_DRAFT_BY_SYMBOL: Record<string, string> = {
  ETH: '0.002 ETH',
  BTC: '0.00012 BTC',
  TRX: '15 TRX',
  TON: '0.05 TON',
  XLM: '0.001 XLM',
};

export function resolveHomeTodoMinerFeeSymbol(item: HomeTodoItem): string {
  return item.minerFeeSymbol?.trim().toUpperCase() || 'ETH';
}

export function defaultHomeTodoMinerFeeDraft(item: HomeTodoItem): string {
  const symbol = resolveHomeTodoMinerFeeSymbol(item);
  return DEFAULT_MINER_FEE_DRAFT_BY_SYMBOL[symbol] ?? `0.002 ${symbol}`;
}

export type HomeTodoMinerFeeQuote = {
  /** `0.000873 ETH` */
  crypto: string;
  /** `$2.14` */
  usd: string;
};

export type HomeTodoMinerFeeSpeed = 'fast' | 'normal' | 'slow';
export type HomeTodoMinerFeeOption = HomeTodoMinerFeeSpeed | 'custom';

export const HOME_TODO_MINER_FEE_SPEEDS: readonly HomeTodoMinerFeeSpeed[] = ['fast', 'normal', 'slow'];

type RawQuote = readonly [crypto: string, usd: string];

const SPEED_QUOTES: Record<'evm' | 'bitcoin', Record<HomeTodoMinerFeeSpeed, RawQuote>> = {
  evm: {
    fast: ['0.00266', '1.52'],
    normal: ['0.001964', '0.43'],
    slow: ['0.000808', '0.26'],
  },
  bitcoin: {
    fast: ['0.000000000877', '0.03'],
    normal: ['0.000000000777', '0.02'],
    slow: ['0.000000000677', '0.01'],
  },
};

const EVM_SPONSORED_QUOTE: RawQuote = ['0.000873', '2.14'];
const EVM_GAS_BALANCE_SUFFICIENT = 2.5;
const EVM_GAS_BALANCE_INSUFFICIENT = 0.00042;

const FIXED_QUOTES: Record<string, RawQuote> = {
  TON: ['0.00000000877', '0.03'],
  XLM: ['0.00001', '0'],
  XRP: ['0.000012', '0.01'],
};

function toQuote([crypto, usd]: RawQuote, symbol: string): HomeTodoMinerFeeQuote {
  return {
    crypto: `${formatDisplayCryptoAmount(crypto)} ${symbol}`,
    usd: `$${formatDisplayFiatAmount(usd)}`,
  };
}

export function formatHomeTodoMinerFeeUsdApprox(quote: HomeTodoMinerFeeQuote): string {
  return `≈ ${quote.usd}`;
}

export function formatHomeTodoMinerFeeQuoteLine(quote: HomeTodoMinerFeeQuote): string {
  return `${quote.crypto} ${formatHomeTodoMinerFeeUsdApprox(quote)}`;
}

export function resolveHomeTodoMinerFeeSpeedQuote(
  item: HomeTodoItem,
  speed: HomeTodoMinerFeeSpeed,
): HomeTodoMinerFeeQuote {
  const table = item.minerFeeNetwork === 'bitcoin' ? SPEED_QUOTES.bitcoin : SPEED_QUOTES.evm;
  return toQuote(table[speed], resolveHomeTodoMinerFeeSymbol(item));
}

export function resolveHomeTodoEvmPayment(item: HomeTodoItem) {
  const gasBalance =
    item.minerFeeAnomaly === 'evm-gas-insufficient'
      ? EVM_GAS_BALANCE_INSUFFICIENT
      : EVM_GAS_BALANCE_SUFFICIENT;
  return {
    sponsoredEnabled: item.minerFeeAnomaly !== 'evm-sponsored-disabled',
    sponsoredQuote: toQuote(EVM_SPONSORED_QUOTE, resolveHomeTodoMinerFeeSymbol(item)),
    gasBalanceInsufficient: gasBalance < Number(EVM_SPONSORED_QUOTE[0]),
  };
}

export function resolveHomeTodoFixedMinerFeeQuote(item: HomeTodoItem): HomeTodoMinerFeeQuote {
  const symbol = resolveHomeTodoMinerFeeSymbol(item);
  const fallback = item.minerFeeNetwork === 'ton' ? FIXED_QUOTES.TON : FIXED_QUOTES.XLM;
  return toQuote(FIXED_QUOTES[symbol] ?? fallback, symbol);
}

export function resolveHomeTodoTronMinerFee(item: HomeTodoItem) {
  return {
    bandwidth: formatTrimmedAmount(2_003_345),
    energy: formatTrimmedAmount(1_000_885),
    availableEnergy: formatTrimmedAmount(1_500_000),
    availableBandwidth: formatTrimmedAmount(3_200_000),
    activationExtraTrx: item.minerFeeAnomaly === 'tron-recipient-inactive' ? 1 : 0,
    teamBalanceInsufficient: item.minerFeeAnomaly === 'tron-team-balance-insufficient',
    estimatedUsd: `$${formatDisplayFiatAmount('10.09')}`,
    originalUsd: `$${formatDisplayFiatAmount('12.08')}`,
  };
}

export type HomeTodoMinerFeeCustomMode = 'advanced' | 'normal';

export type HomeTodoMinerFeeCustomDraft = {
  mode: HomeTodoMinerFeeCustomMode;
  maxFee: string;
  maxPriorityFee: string;
  gasPrice: string;
  gasLimit: string;
  feeRate: string;
};

export function defaultHomeTodoMinerFeeCustomDraft(item: HomeTodoItem): HomeTodoMinerFeeCustomDraft {
  return {
    mode: item.minerFeeNetwork === 'bitcoin' ? 'normal' : 'advanced',
    maxFee: '59',
    maxPriorityFee: '1.8',
    gasPrice: '59',
    gasLimit: '1.8',
    feeRate: '3',
  };
}

export function sanitizeHomeTodoMinerFeeInput(value: string): string {
  const cleaned = value.replace(/[^\d.]/g, '');
  const [integer, ...rest] = cleaned.split('.');
  return rest.length > 0 ? `${integer}.${rest.join('')}` : integer;
}

export function isHomeTodoMinerFeeCustomDraftValid(
  item: HomeTodoItem,
  draft: HomeTodoMinerFeeCustomDraft,
): boolean {
  const fields =
    item.minerFeeNetwork === 'bitcoin'
      ? [draft.feeRate]
      : draft.mode === 'advanced'
        ? [draft.maxFee, draft.maxPriorityFee, draft.gasLimit]
        : [draft.gasPrice, draft.gasLimit];
  return fields.every((field) => Number.parseFloat(field) > 0);
}

export function buildHomeTodoMinerFeeCustomQuote(
  item: HomeTodoItem,
  draft: HomeTodoMinerFeeCustomDraft,
): HomeTodoMinerFeeQuote {
  const symbol = resolveHomeTodoMinerFeeSymbol(item);
  if (item.minerFeeNetwork === 'bitcoin') {
    const scale = (Number.parseFloat(draft.feeRate) || 3) / 3;
    return {
      crypto: `${formatTrimmedAmount(0.000000000577 * scale, 12)} ${symbol}`,
      usd: `$${formatTrimmedFiatAmount(0.01 * scale)}`,
    };
  }
  const gasLimit = Number.parseFloat(draft.gasLimit) || 1.8;
  const feeBasis =
    Number.parseFloat(draft.mode === 'normal' ? draft.gasPrice : draft.maxFee) || 59;
  const scale = (feeBasis / 59) * (gasLimit / 1.8);
  return {
    crypto: `${formatTrimmedAmount(0.00023 * scale, 5)} ${symbol}`,
    usd: `$${formatTrimmedFiatAmount(0.56 * scale)}`,
  };
}
