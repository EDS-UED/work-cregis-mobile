import { resolveHomeTodoMinerFeeSymbol } from '@/scenes/home/homeTodoMinerFee';
import type { HomeTodoItem } from '@/store';

const ACTIVATION_RESERVE = 1;

export type HomeTodoReceiverAnomalyView = {
  tagKey: string;
  feedbackKey: string;
  params: Record<string, string>;
  tone: 'notes' | 'danger';
  /** 点「签名」时的拦截；`null` 可直接签名。 */
  intercept: {
    titleKey: string;
    bodyKey: string;
    canContinue: boolean;
  } | null;
};

export function resolveHomeTodoReceiverAnomaly(item: HomeTodoItem): HomeTodoReceiverAnomalyView | null {
  if (item.category !== 'sign') {
    return null;
  }
  if (item.recipientBlacklisted) {
    /** 拦截由 `blacklist` 校验层负责。 */
    return {
      tagKey: 'home.blacklist',
      feedbackKey: 'home.todoBlacklistBody',
      params: {},
      tone: 'danger',
      intercept: null,
    };
  }
  if (!item.receiverAnomaly) {
    return null;
  }
  const unit = resolveHomeTodoMinerFeeSymbol(item);
  const token = item.currency.trim().toUpperCase();
  const params = { amount: String(ACTIVATION_RESERVE), unit, token };

  if (item.receiverAnomaly === 'danger') {
    return {
      tagKey: 'home.todoReceiverDanger',
      feedbackKey: 'home.todoReceiverDangerFeedback',
      params,
      tone: 'danger',
      intercept: {
        titleKey: 'home.todoReceiverDangerTitle',
        bodyKey: 'home.todoReceiverDangerBody',
        canContinue: true,
      },
    };
  }

  if (item.receiverAnomaly === 'trustline-missing') {
    return {
      tagKey: 'home.todoReceiverTrustlineMissing',
      feedbackKey: 'home.todoReceiverTrustlineBody',
      params,
      tone: 'notes',
      intercept: {
        titleKey: 'home.todoReceiverTrustlineMissing',
        bodyKey: 'home.todoReceiverTrustlineBody',
        canContinue: false,
      },
    };
  }

  const tagKey = 'home.todoReceiverInactive';
  if (token !== unit) {
    return {
      tagKey,
      feedbackKey: 'home.todoReceiverInactiveToken',
      params,
      tone: 'notes',
      intercept: { titleKey: tagKey, bodyKey: 'home.todoReceiverInactiveToken', canContinue: false },
    };
  }
  const amount = Number(item.amount.replace(/,/g, ''));
  if (amount < ACTIVATION_RESERVE) {
    return {
      tagKey,
      feedbackKey: 'home.todoReceiverInactiveMin',
      params,
      tone: 'notes',
      intercept: { titleKey: tagKey, bodyKey: 'home.todoReceiverInactiveMin', canContinue: false },
    };
  }
  return {
    tagKey,
    feedbackKey: 'home.todoReceiverInactiveOk',
    params,
    tone: 'notes',
    intercept: null,
  };
}
