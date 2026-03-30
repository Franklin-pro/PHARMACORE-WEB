// src/hooks/useAuth.js
import { useEffect } from 'react';
import useAuthStore from '../store/auth.store';

export const useAuth = () => {
  const { 
    token, 
    user, 
    tenantId,
    currentTenantName,
    tenantSwitchVersion,
    role, 
    isCollaborativeRetail,
    setAuth, 
    logout, 
    initializeAuth,  // Changed from initAuth to initializeAuth
    isAuthenticated,
    switchTenant
  } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return {
    token,
    user,
    tenantId,
    currentTenantName,
    tenantSwitchVersion,
    role,
    isCollaborativeRetail,
    setAuth,
    logout,
    switchTenant,
    isAuthenticated: isAuthenticated(),
  };
};
