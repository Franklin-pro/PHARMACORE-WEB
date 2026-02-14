import api from './api';

export const tenantService = {
  // Create new pharmacy/tenant
  createTenant: async (tenantData) => {
    const response = await api.post('/tenants/tenant-user', tenantData);
    return response.data;
  },

  // Create user in specific tenant
  createUser: async (tenantId, userData) => {
    const response = await api.post(`/tenants/${tenantId}/users`, {
      users: [userData] // ✅ wrap in array
    });
    return response.data;
  },
  
  // Change password (for new users)
  changePassword: async (passwordData) => {
    const response = await api.put('/tenants/change-password', passwordData);
    return response.data;
  },

  // Get all tenants (for owner)
  getTenants: async () => {
    const response = await api.get('/tenants/my-pharmacies');
    return response.data;
  },
  

  // Get users in a tenant
  getTenantUsers: async (tenantId) => {
    const response = await api.get(`/tenants/${tenantId}/users`);
    return response.data;
  },

  // Get single tenant
  getTenant: async (tenantId) => {
    const response = await api.get(`/tenants/${tenantId}`);
    return response.data;
  },

  // Get data by tenant name
  getDataByTenantName: async (tenantName) => {
    const response = await api.get(`/all-pharmacies/${tenantName}/pharmacies`);
    return response.data;
  },

  // Update tenant settings
  updateTenant: async (tenantId, data) => {
    const response = await api.put(`/tenants/${tenantId}`, data);
    return response.data;
  },

  // Get notification preferences
  getNotificationPreferences: async (tenantId) => {
    const response = await api.get(`/tenants/${tenantId}/notification-preferences`);
    return response.data;
  },

  // Update notification preferences
  updateNotificationPreferences: async (tenantId, preferences) => {
    const response = await api.put(`/tenants/${tenantId}/notification-preferences`, preferences);
    return response.data;
  }
};