// services/superAdmin.service.js
import api from './api';

const superAdminService = {
  // Dashboard Metrics
  getMetrics: async () => {
    return await api.get('/super-admin/metrics/');
  },

  // Tenants Management
  listTenants: async (params = {}) => {
    return await api.get('/super-admin/tenants/', { params });
  },

  getTenant: async (id) => {
    return await api.get(`/super-admin/tenants/${id}/`);
  },

  updateTenantStatus: async (id, data) => {
    return await api.patch(`/super-admin/tenants/${id}/status/`, data);
  },

  // Subscriptions Management
  listSubscriptions: async (params = {}) => {
    return await api.get('/super-admin/subscriptions/', { params });
  },

  getSubscription: async (id) => {
    return await api.get(`/super-admin/subscriptions/${id}/`);
  },

  changePlan: async (id, data) => {
    return await api.patch(`/super-admin/subscriptions/${id}/plan/`, data);
  },

  extendTrial: async (id, data) => {
    return await api.post(`/subscriptions/${id}/extend-trial/`, data);
  },
 getAllUsers: async () => {
    return await api.get('/super-admin/users')
  },

  markExpired: async (id) => {
    return await api.post(`/super-admin/subscriptions/${id}/expire/`);
  },

  cancelSubscription: async (id) => {
    return await api.patch(`/super-admin/subscriptions/${id}/cancel/`);
  },

  // Plans Management
  listPlans: async (params = {}) => {
    return await api.get('/super-admin/plans/', { params });
  },

  getPlan: async (id) => {
    return await api.get(`/super-admin/plans/${id}/`);
  },

  createPlan: async (data) => {
    return await api.post('/super-admin/plans/', data);
  },

  updatePlan: async (id, data) => {
    return await api.put(`/super-admin/plans/${id}/`, data);
  },

  deletePlan: async (id) => {
    return await api.delete(`/super-admin/plans/${id}/`);
  },

  // Audit Logs
  getAuditLogs: async (params = {}) => {
    return await api.get('/super-admin/audit-logs/', { params });
  },

  // System Settings
  getSystemSettings: async () => {
    return await api.get('/super-admin/settings/');
  },

  updateSystemSettings: async (data) => {
    return await api.put('/super-admin/settings/', data);
  }
};

export default superAdminService;
