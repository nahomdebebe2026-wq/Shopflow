export const DEFAULT_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

export const TAX_RATE = 0.08;
export const STANDARD_DELIVERY_FEE = 15;
export const FREE_DELIVERY_THRESHOLD = 150;

export function calculateOrderTotals(subtotal: number): {
  deliveryFee: number;
  tax: number;
  total: number;
} {
  const safeSubtotal = Math.max(0, subtotal);
  const deliveryFee =
    safeSubtotal === 0 || safeSubtotal > FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const tax = Number((safeSubtotal * TAX_RATE).toFixed(2));
  const total = Number((safeSubtotal + deliveryFee + tax).toFixed(2));

  return { deliveryFee, tax, total };
}

export function isValidExternalUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('#')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatCurrency(amount: number): string {
  return `$${Number.isFinite(amount) ? amount.toFixed(2) : '0.00'}`;
}
