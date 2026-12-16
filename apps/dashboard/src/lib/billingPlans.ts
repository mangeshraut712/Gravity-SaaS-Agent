export type SubscriptionTier = 'free' | 'pro' | 'business';

export interface PlanLimits {
  maxAgents: number;
  maxMessagesPerMonth: number;
  /** Burst cap per owner account, across all agents, over a rolling 60 s window. */
  maxMessagesPerMinute: number;
}

export function getPlanLimits(tier: SubscriptionTier): PlanLimits {
  switch (tier) {
    case 'pro':
      return { maxAgents: 5, maxMessagesPerMonth: 5000, maxMessagesPerMinute: 100 };
    case 'business':
      return { maxAgents: 10_000, maxMessagesPerMonth: 1_000_000, maxMessagesPerMinute: 1000 };
    case 'free':
      return { maxAgents: 1, maxMessagesPerMonth: 100, maxMessagesPerMinute: 10 };
    default: {
      const _exhaustive: never = tier;
      return _exhaustive;
    }
  }
}

export function resolveTierFromProductId(productId: string | null): SubscriptionTier | null {
  if (!productId) return null;
  const proId = process.env.POLAR_PRO_PRODUCT_ID;
  const businessId = process.env.POLAR_BUSINESS_PRODUCT_ID;

  if (businessId && productId === businessId) return 'business';
  if (proId && productId === proId) return 'pro';
  return null;
}

export function buildPolarCheckoutUrl(
  targetTier: SubscriptionTier,
  customerEmail: string | null,
): string | null {
  // This helper is used by the client-rendered billing page. Product IDs and
  // the application origin are intentionally public checkout configuration;
  // the webhook secret remains server-only.
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? process.env.APP_URL;
  const proId =
    process.env.NEXT_PUBLIC_POLAR_PRO_PRODUCT_ID ?? process.env.POLAR_PRO_PRODUCT_ID;
  const businessId =
    process.env.NEXT_PUBLIC_POLAR_BUSINESS_PRODUCT_ID ??
    process.env.POLAR_BUSINESS_PRODUCT_ID;

  const productId =
    targetTier === 'pro' ? proId : targetTier === 'business' ? businessId : null;

  if (!appUrl || !productId) {
    return null;
  }

  const root = appUrl.replace(/\/+$/, '');
  const base = 'https://polar.sh/checkout';
  const params = new URLSearchParams({
    product_id: productId,
    success_url: `${root}/billing?status=success`,
    cancel_url: `${root}/billing?status=cancelled`,
  });

  if (customerEmail) {
    params.set('customer_email', customerEmail);
  }

  return `${base}?${params.toString()}`;
}


export function planFeatures(tier: SubscriptionTier) {
  const { maxAgents, maxMessagesPerMonth } = getPlanLimits(tier);
  return [
    `${maxAgents.toLocaleString('en-US')} AI agent${maxAgents === 1 ? '' : 's'}`,
    `${maxMessagesPerMonth.toLocaleString('en-US')} messages/month`,
  ];
}

// Use the same monthly boundary in the browser and on the chat server.
export function billingMonthStart(now = new Date()): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}
