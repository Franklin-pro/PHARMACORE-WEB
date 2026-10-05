// src/services/auth.service.js
import api from './api';

export const authService = {
  async login(loginData) {
    try {
      // loginData can be { email, password } or { email, password, pharmacyId }
      const response = await api.post('/login/', loginData);
      if (loginData.remember_me) {
        localStorage.setItem('remember_me', 'true');
      } else {
        localStorage.removeItem('remember_me');
      }
      return response.data;
    } catch (error) {
      console.error('Auth service: Login error', error);
      throw error;
    }
  },

  async confirmTenantSelection(email, tenantId, tempToken) {
    try {
      // Use temp token for tenant confirmation
      const response = await api.post('/select-tenant/', 
        {
          email,
          tenantId: tenantId
        },
        {
          headers: {
            'Authorization': `Bearer ${tempToken}`
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Auth service: Tenant confirmation error', error);
      throw error;
    }
  },

  register: async (data) => {
    const response = await api.post('/register-tenant/', data);
    return response.data;
  },
  forgotPassword: async (email) => {
    const response = await api.post('/forgot-password/', { email });
    return response.data;
  },

  logout: async () => {
    try {
      await api.post('/auth/logout/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  changePassword: async (passwordData) => {
    const response = await api.post('/change-password/', passwordData);
    return response.data;
  },

  // Demo accounts only: roles available in the role switcher
  getDemoRoles: async (tenantId) => {
    const response = await api.get('/auth/demo-roles/', { params: { tenantId } });
    return response.data;
  },

  // Demo accounts only: switch role in the same pharmacy (returns a new login payload)
  switchRole: async (tenantId, role) => {
    const response = await api.post('/auth/switch-role/', { tenantId, role });
    return response.data;
  }
};