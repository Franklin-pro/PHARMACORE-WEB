import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { tenantService } from '../services/tenant.service';

export const useTenantData = () => {
  const { currentTenantName } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDataByTenant = async (tenantName) => {
    if (!tenantName) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await tenantService.getDataByTenantName(tenantName);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentTenantName) {
      fetchDataByTenant(currentTenantName);
    }
  }, [currentTenantName]);

  return { data, loading, error, refetch: () => fetchDataByTenant(currentTenantName) };
};