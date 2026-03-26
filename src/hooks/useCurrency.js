import { useMemo } from 'react';
import useAuthStore from '../store/auth.store';
import { detectApiCurrency, formatCurrency as baseCurrencyFormat, formatAmount as baseAmountFormat, getCurrencySymbol } from '../utils/currency';

export const useCurrency = () => {
  const pharmacyCurrency = useAuthStore(state => state.pharmacyCurrency || 'RWF');
  const setPharmacyCurrency = useAuthStore(state => state.setPharmacyCurrency);
  
  const formatCurrency = useMemo(() => {
    return (amount) => baseCurrencyFormat(amount, pharmacyCurrency);
  }, [pharmacyCurrency]);

  const formatAmount = useMemo(() => {
    return (amount) => baseAmountFormat(amount);
  }, []);

  const currencySymbol = useMemo(() => {
    return getCurrencySymbol(pharmacyCurrency);
  }, [pharmacyCurrency]);

  const resolveCurrencyFromApi = useMemo(() => {
    return (payload, fallbackCurrency) => {
      const resolved = detectApiCurrency(payload, fallbackCurrency || pharmacyCurrency);
      if (resolved && resolved !== pharmacyCurrency) {
        setPharmacyCurrency(resolved);
      }
      return resolved;
    };
  }, [pharmacyCurrency, setPharmacyCurrency]);

  return {
    currency: pharmacyCurrency,
    formatCurrency,
    formatAmount,
    currencySymbol,
    resolveCurrencyFromApi
  };
};
