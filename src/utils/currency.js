import useAuthStore from '../store/auth.store';

// Currency configuration for East African countries
export const CURRENCIES = {
  KES: { symbol: 'KSh', name: 'Kenyan Shilling', country: 'Kenya' },
  UGX: { symbol: 'USh', name: 'Ugandan Shilling', country: 'Uganda' },
  TZS: { symbol: 'TSh', name: 'Tanzanian Shilling', country: 'Tanzania' },
  RWF: { symbol: 'RWF', name: 'Rwandan Franc', country: 'Rwanda' },
  ETB: { symbol: 'Br', name: 'Ethiopian Birr', country: 'Ethiopia' },
  USD: { symbol: '$', name: 'US Dollar', country: 'International' },
};

export const DEFAULT_CURRENCY = 'RWF';

const COMPACT_UNITS = [
  { value: 1e12, suffix: 't' },
  { value: 1e9, suffix: 'b' },
  { value: 1e6, suffix: 'm' },
  { value: 1e3, suffix: 'k' },
];

/**
 * Get currency symbol
 */
export const getCurrencySymbol = (
  currency = DEFAULT_CURRENCY
) => {
  return CURRENCIES[currency]?.symbol || currency;
};

/**
 * Format plain amount in compact style with lowercase suffix.
 * Example: 90900 -> 90.90k
 */
export const formatAmount = (amount, fractionDigits = 2) => {
  const parsedAmount = Number(amount);
  if (Number.isNaN(parsedAmount)) {
    return (0).toFixed(fractionDigits);
  }

  const sign = parsedAmount < 0 ? '-' : '';
  const absoluteAmount = Math.abs(parsedAmount);

  for (const unit of COMPACT_UNITS) {
    if (absoluteAmount >= unit.value) {
      return `${sign}${(absoluteAmount / unit.value).toFixed(fractionDigits)}${unit.suffix}`;
    }
  }

  return `${sign}${absoluteAmount.toFixed(fractionDigits)}`;
};

/**
 * Format currency amount
 * @param amount number
 * @param currency string (optional - will use user's currency if not provided)
 * @param compact boolean -> true = K / M / B format
 * @param fallbackCurrency string (optional - fallback if currency is not provided)
 */
export const formatCurrency = (
  amount,
  currency,
  compact = true,
  fallbackCurrency
) => {
  // If no currency provided, get from auth store or fallback
  if (!currency) {
    if (fallbackCurrency) {
      currency = fallbackCurrency;
    } else {
      try {
        const { getPharmacyCurrency } = useAuthStore.getState();
        currency = getPharmacyCurrency();
      } catch (error) {
        currency = DEFAULT_CURRENCY;
      }
    }
  }
  const currencyInfo = CURRENCIES[currency];
  if (!currencyInfo || amount === null || amount === undefined) {
    return `${amount}`;
  }

  const parsedAmount = Number(amount);
  if (Number.isNaN(parsedAmount)) {
    return `${currencyInfo.symbol} ${formatAmount(0)}`;
  }

  if (compact) {
    return `${currencyInfo.symbol} ${formatAmount(parsedAmount)}`;
  }

  const formatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `${currencyInfo.symbol} ${formatter.format(parsedAmount)}`;
};

/**
 * Format number ONLY in compact style (no currency)
 * Example: 1500 -> 1.5K
 */
export const formatCompactNumber = (value) => {
  return formatAmount(value);
};

const hasCurrencyCode = (value) => (
  typeof value === 'string' &&
  value.trim().length >= 3 &&
  value.trim().length <= 5
);

const detectCurrencyRecursive = (payload, visited) => {
  if (!payload) return null;
  if (typeof payload !== 'object') return null;
  if (visited.has(payload)) return null;
  visited.add(payload);

  if (hasCurrencyCode(payload.currency)) {
    return payload.currency.trim().toUpperCase();
  }

  if (Array.isArray(payload)) {
    for (let i = 0; i < Math.min(payload.length, 10); i += 1) {
      const found = detectCurrencyRecursive(payload[i], visited);
      if (found) return found;
    }
    return null;
  }

  const priorityKeys = ['results', 'items', 'data', 'payload'];
  for (const key of priorityKeys) {
    if (payload[key] !== undefined) {
      const found = detectCurrencyRecursive(payload[key], visited);
      if (found) return found;
    }
  }

  for (const key of Object.keys(payload)) {
    if (priorityKeys.includes(key)) continue;
    const found = detectCurrencyRecursive(payload[key], visited);
    if (found) return found;
  }

  return null;
};

/**
 * Detect currency from any API payload shape.
 * Supports top-level currency and nested results/items/data arrays or objects.
 */
export const detectApiCurrency = (payload, fallbackCurrency = DEFAULT_CURRENCY) => {
  const detected = detectCurrencyRecursive(payload, new WeakSet());
  return detected || fallbackCurrency || DEFAULT_CURRENCY;
};
