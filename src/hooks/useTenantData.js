// src/hooks/useTenantData.js
import { useEffect } from 'react';
import { useAuth } from './useAuth';

/**
 * Hook to automatically refetch data when tenant switches
 * @param {Function} fetchFunction - Function to call when tenant changes
 * @param {Array} dependencies - Additional dependencies for the effect
 */
export const useTenantData = (fetchFunction, dependencies = []) => {
  const { tenantSwitchVersion } = useAuth();

  useEffect(() => {
    fetchFunction();
  }, [tenantSwitchVersion, ...dependencies]);
};
