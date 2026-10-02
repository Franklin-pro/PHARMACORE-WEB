import axios from 'axios';
import useSubscriptionStore from '../store/subscription.store';
import useAuthStore from '../store/auth.store';

const getResponseMessages = (data) => {
  const candidates = [
    data?.detail,
    data?.error,
    data?.message,
    ...(Array.isArray(data?.non_field_errors) ? data.non_field_errors : []),
    ...(Array.isArray(data?.errors) ? data.errors : []),
  ];

  return candidates
    .filter((value) => typeof value === 'string')
    .map((value) => value.toLowerCase());
};

const isPlanUpgrade403 = (error) => {
  const responseStatus = error.response?.status;
  if (responseStatus !== 403) {
    return false;
  }

  const { user } = useAuthStore.getState();
  if (user?.role?.toUpperCase() === 'SUPER_ADMIN') {
    return false;
  }

  const requestUrl = String(error.config?.url || '').toLowerCase();
  const ignoredRoutes = ['/login', '/register', '/change-password', '/forgot-password'];

  if (ignoredRoutes.some((route) => requestUrl.includes(route))) {
    return false;
  }

  const messages = getResponseMessages(error.response?.data);
  const upgradeSignals = [
    'current subscription plan does not allow this business type',
    'plan upgrade required',
    'upgrade your plan',
    'subscription expired',
    'subscription inactive',
    'feature not available on your current plan',
    'plan does not allow',
  ];

  return messages.some((message) =>
    upgradeSignals.some((signal) => message.includes(signal))
  );
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL|| 'https://api.pharmalinkr.com/api',
  //  baseURL: import.meta.env.VITE_API_BASE_URL|| 'http://127.0.0.1:8000/api',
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
        tenantId,
        ...config.params,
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

    if (isPlanUpgrade403(error)) {
      const { openUpgradePrompt, upgradePrompt } = useSubscriptionStore.getState();
      const { currentTenantName, tenantId, user } = useAuthStore.getState();

      if (!upgradePrompt?.isOpen) {
        openUpgradePrompt({
          tenantName: currentTenantName || user?.tenant_name || '',
          tenantId: tenantId || user?.tenant_id || '',
          title: 'Plan Upgrade Required',
          description:
            'Your current subscription plan does not allow this feature or business type. Upgrade your plan to continue using these features.',
        });
      }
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
