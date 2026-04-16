// src/store/auth.store.js
import { create } from 'zustand';
import { decodeJwt, isTokenExpired } from '../utils/decodeJwt';

const useAuthStore = create((set, get) => ({
  token: null,
  user: null,
  tenantId: null,
  currentTenantName: null,
  tenantSwitchVersion: 0,
  pharmacyCurrency: 'RWF',
  role: null,
  isCollaborativeRetail: true,
  isInitialized: false,

  // Set auth data (call this after successful login)
  /**
   * Set auth data (call this after successful login)
   * @param {string} token
   * @param {object} userData
   * @param {string} [fallbackCurrency] - currency from API root if not in user
   */
  setAuth: async (token, userData, fallbackCurrency) => {
    const decoded = decodeJwt(token);
    const user = userData || decoded;

    let tenantName = user?.tenant_name || decoded?.tenant_name || decoded?.tenantName;

    // If no tenant name, fetch from user profile
    if (!tenantName) {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/users/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        if (response.ok) {
          const profileData = await response.json();
          tenantName = profileData.data?.pharmacy_name || profileData.pharmacy_name;
        }
      } catch (error) {
        console.error('Failed to fetch user profile:', error);
      }
    }

    // Use user.currency, fallbackCurrency, or decoded token
    const pharmacyCurrency = user?.currency || fallbackCurrency || decoded?.currency || 'RWF';

    const isCollaborativeRetail = user?.isCollaborativeRetail ?? user?.is_collaborative_retail ?? true;

    const authData = {
      token,
      user,
      tenantId: user?.tenant_id || decoded?.tenant_id,
      currentTenantName: tenantName,
      pharmacyCurrency,
      role: user?.role || decoded?.role,
      isCollaborativeRetail,
      isInitialized: true,
    };

    set(authData);

    // Store in sessionStorage
    sessionStorage.setItem('auth-data', JSON.stringify({
      token,
      user,
      tenantId: authData.tenantId,
      currentTenantName: authData.currentTenantName,
      tenantSwitchVersion: authData.tenantSwitchVersion || 0,
      pharmacyCurrency: authData.pharmacyCurrency,
      role: authData.role,
      isCollaborativeRetail: authData.isCollaborativeRetail
    }));

    // Set API header for future requests
    if (window.api) {
      window.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  },

  // Clear auth data
  logout: () => {
    set({
      token: null,
      user: null,
      tenantId: null,
      currentTenantName: null,
      tenantSwitchVersion: 0,
      pharmacyCurrency: 'RWF',
      role: null,
      isCollaborativeRetail: true,
      isInitialized: true,
    });

    // Clear sessionStorage
    sessionStorage.removeItem('auth-data');
    
    // Clear legacy localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('tenant_id');
    localStorage.removeItem('auth-storage');

    // Clear API header
    if (window.api) {
      delete window.api.defaults.headers.common['Authorization'];
    }
  },

  // Initialize auth on app start
  initializeAuth: () => {
    const state = get();
    
    if (state.isInitialized) {
      return state.isAuthenticated();
    }

    // Check sessionStorage first
    const sessionData = sessionStorage.getItem('auth-data');
    if (sessionData) {
      try {
        const authData = JSON.parse(sessionData);
        if (authData.token && !isTokenExpired(authData.token)) {
          set({
            ...authData,
            tenantSwitchVersion: authData.tenantSwitchVersion || 0,
            isInitialized: true,
          });
          
          if (window.api) {
            window.api.defaults.headers.common['Authorization'] = `Bearer ${authData.token}`;
          }
          
          return true;
        }
      } catch (error) {
        console.error('Error parsing session auth data:', error);
        sessionStorage.removeItem('auth-data');
      }
    }

    // Check legacy localStorage for migration
    const legacyToken = localStorage.getItem('token');
    const legacyUserStr = localStorage.getItem('user');
    
    if (legacyToken && legacyUserStr) {
      try {
        const legacyUser = JSON.parse(legacyUserStr);
        if (!isTokenExpired(legacyToken)) {
          const decoded = decodeJwt(legacyToken);
          const authData = {
            token: legacyToken,
            user: legacyUser,
            tenantId: legacyUser?.tenant_id || decoded?.tenant_id,
            currentTenantName: legacyUser?.tenant_name || decoded?.tenant_name || decoded?.tenantName,
            tenantSwitchVersion: 0,
            pharmacyCurrency: legacyUser?.currency || decoded?.currency || 'RWF',
            role: legacyUser?.role || decoded?.role,
            isCollaborativeRetail: legacyUser?.isCollaborativeRetail ?? legacyUser?.is_collaborative_retail ?? true,
          };
          
          set({ ...authData, isInitialized: true });
          
          // Migrate to sessionStorage
          sessionStorage.setItem('auth-data', JSON.stringify(authData));
          
          // Clear legacy storage
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('tenant_id');
          localStorage.removeItem('auth-storage');
          
          if (window.api) {
            window.api.defaults.headers.common['Authorization'] = `Bearer ${legacyToken}`;
          }
          
          return true;
        }
      } catch (error) {
        console.error('Error migrating legacy auth data:', error);
      }
    }

    set({ isInitialized: true });
    return false;
  },

      // Check if user is authenticated
      isAuthenticated: () => {
        const { token, user } = get();
        return !!(token && user && !isTokenExpired(token));
      },

      // Get current user
      getCurrentUser: () => {
        return get().user;
      },

      // Get tenant ID
      getTenantId: () => {
        return get().tenantId;
      },

      // Get tenant name
      getTenantName: () => {
        return get().currentTenantName;
      },

      // Get pharmacy currency
      getPharmacyCurrency: () => {
        return get().pharmacyCurrency || 'RWF';
      },

      // Update pharmacy currency
      setPharmacyCurrency: (currency) => {
        set({ pharmacyCurrency: currency || 'RWF' });
      },

  // Switch tenant (for owners)
  switchTenant: (newTenantId, tenantName, currency = 'RWF') => {
    const { role, user, tenantSwitchVersion } = get();
    if (role === 'OWNER') {
      const updatedUser = user ? {
        ...user,
        tenant_id: newTenantId,
        tenant_name: tenantName
      } : user;

      const updatedData = { 
        tenantId: newTenantId,
        currentTenantName: tenantName,
        user: updatedUser,
        tenantSwitchVersion: (tenantSwitchVersion || 0) + 1,
        pharmacyCurrency: currency || 'RWF'
      };
      
      set(updatedData);
      
      // Update sessionStorage
      const sessionData = sessionStorage.getItem('auth-data');
      if (sessionData) {
        try {
          const authData = JSON.parse(sessionData);
          sessionStorage.setItem('auth-data', JSON.stringify({
            ...authData,
            ...updatedData
          }));
        } catch (error) {
          console.error('Error updating session data:', error);
        }
      }

      // Keep legacy user in sync for screens that still read from localStorage.
      const legacyUser = localStorage.getItem('user');
      if (legacyUser) {
        try {
          localStorage.setItem('user', JSON.stringify({
            ...JSON.parse(legacyUser),
            tenant_id: newTenantId,
            tenant_name: tenantName
          }));
        } catch (error) {
          console.error('Error updating localStorage user:', error);
        }
      }
    }
  },
}));

export default useAuthStore;
