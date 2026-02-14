import { useMemo } from 'react';
import useAuthStore from '../store/auth.store';
import { formatCurrency as baseCurrencyFormat, getCurrencySymbol } from '../utils/currency';

export const useCurrency = () => {
  const pharmacyCurrency = useAuthStore(state => state.pharmacyCurrency || 'RWF');
  
  const formatCurrency = useMemo(() => {
    return (amount) => baseCurrencyFormat(amount, pharmacyCurrency);
  }, [pharmacyCurrency]);

  const currencySymbol = useMemo(() => {
    return getCurrencySymbol(pharmacyCurrency);
  }, [pharmacyCurrency]);

  return {
    currency: pharmacyCurrency,
    formatCurrency,
    currencySymbol
  };
};