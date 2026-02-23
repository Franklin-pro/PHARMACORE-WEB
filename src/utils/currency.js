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

/**
 * Get currency symbol
 */
export const getCurrencySymbol = (
  currency = DEFAULT_CURRENCY
) => {
  return CURRENCIES[currency]?.symbol || currency;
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
  compact = false,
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

  const formatter = new Intl.NumberFormat('en-US', {
    notation: compact ? 'compact' : 'standard',
    compactDisplay: 'short', // K, M, B
    minimumFractionDigits: compact ? 0 : 2,
    maximumFractionDigits: compact ? 1 : 2,
  });

  return `${currencyInfo.symbol} ${formatter.format(amount)}`;
};

/**
 * Format number ONLY in compact style (no currency)
 * Example: 1500 -> 1.5K
 */
export const formatCompactNumber = (value) => {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: 1,
  }).format(value);
};
