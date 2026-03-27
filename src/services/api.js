import axios from 'axios';
import useSubscriptionStore from '../store/subscription.store';
import useAuthStore from '../store/auth.store';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token and tenantId
api.interceptors.request.use(
  (config) => {
    // Get token from sessionStorage first, then fallback to localStorage
    let token = null;
    
    const sessionData = sessionStorage.getItem('auth-data');
    if (sessionData) {
      try {
        const authData = JSON.parse(sessionData);
        token = authData.token;
      } catch (e) {}
    }
    
    // Fallback to legacy localStorage
    if (!token) {
      token = localStorage.getItem('token');
    }
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Extract tenantId from JWT token
    let tenantId = null;
    if (token) {
      try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64)
            .split('')
            .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const decoded = JSON.parse(jsonPayload);
        tenantId = decoded.tenant_id || decoded.tenantId;
      } catch (e) {
        console.error('Failed to decode JWT token:', e);
      }
    }
    
    // Add tenantId as query parameter if available
    if (tenantId) {
      config.params = {
        ...config.params,
        tenantId: tenantId
      };
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const responseStatus = error.response?.status;
    const responseDetail = error.response?.data?.detail;

    if (
      responseStatus === 403 &&
      responseDetail === 'Current subscription plan does not allow this business type.'
    ) {
      const { openUpgradePrompt } = useSubscriptionStore.getState();
      const { currentTenantName, tenantId, user } = useAuthStore.getState();

      openUpgradePrompt({
        tenantName: currentTenantName || user?.tenant_name || '',
        tenantId: tenantId || user?.tenant_id || '',
        title: 'Plan Upgrade Required',
        description:
          'Your current subscription plan does not allow this business type. Upgrade your plan to continue using these features.',
      });
    }

    if (responseStatus === 401) {
      // Clear all auth data
      sessionStorage.removeItem('auth-data');
      localStorage.removeItem('token');
      localStorage.removeItem('auth-storage');
      localStorage.removeItem('tenant_id');
      localStorage.removeItem('user');
      
      // Redirect to login without query params
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Expose api globally so other modules (store) can update headers immediately
try {
  window.api = api;
} catch (e) {
  // ignore (e.g., server-side render)
}
