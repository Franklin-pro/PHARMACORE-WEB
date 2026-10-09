import api from './api';

// Owner Service - All endpoints for OWNER role
export const ownerService = {
  // User Management
  createUser: async (userData) => {
    const response = await api.post('/owner/create-user/', userData);
    return response.data;
  },

  getUsersDashboard: async () => {
    const response = await api.get('/owner/users/dashboard/');
    return response.data;
  },

  getUsers: async () => {
    const response = await api.get('/owner/users/');
    return response.data;
  },

  updateUser: async (userId, userData) => {
    const response = await api.patch(`/owner/users/${userId}/`, userData);
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await api.delete(`/owner/users/${userId}/`);
    return response.data;
  },

  updateUserStatus: async (userId, statusData) => {
    const response = await api.put(`/owner/users/${userId}/status/`, statusData);
    return response.data;
  },

  resetUserPassword: async (userId) => {
    const response = await api.post(`/owner/users/${userId}/reset-password/`);
    return response.data;
  },

  getUsersSummary: async () => {
    const response = await api.get('/users/summary/');
    return response.data;
  },

  // Notifications
  getNotifications: async () => {
    const response = await api.get('/owner/notifications/');
    return response.data;
  },

  getNotificationsDashboard: async () => {
    const response = await api.get('/owner/notifications/dashboard/');
    return response.data;
  },

  getNotificationDetail: async (notificationId) => {
    const response = await api.get(`/owner/notifications/${notificationId}/`);
    return response.data;
  },

  // Mark notification as read (PATCH)
  markNotificationAsRead: async (notificationId) => {
    const response = await api.patch(`/owner/notifications/${notificationId}/`, {
      isRead: true
    });
    return response.data;
  },

  // Delete notification (DELETE)
  deleteNotification: async (notificationId) => {
    const response = await api.delete(`/owner/notifications/${notificationId}/`);
    return response.data;
  },

  // Dashboard
  getDashboard: async () => {
    const response = await api.get('/owner/dashboard/');
    return response.data;
  },

  getDashboardSummary: async () => {
    const response = await api.get('/owner/dashboard/summary/');
    return response.data;
  },

  getDashboardSalesTrend: async () => {
    const response = await api.get('/owner/dashboard/sales-trend/');
    return response.data;
  },

  getDashboardPartialInvoices: async () => {
    const response = await api.get('/owner/dashboard/partial-invoices/');
    return response.data;
  },
updateNotificationSettings: async (settingsData) => {
    const response = await api.patch('/owner/notifications/settings/', settingsData);
    return response.data;
  },
  // Invoices
  getInvoices: async () => {
    const response = await api.get('/owner/invoices/');
    return response.data;
  },

  getInvoicesDashboard: async () => {
    const response = await api.get('/owner/invoices/dashboard/');
    return response.data;
  },

  getInvoicesSummary: async () => {
    const response = await api.get('/owner/invoices/summary/');
    return response.data;
  },
  changePassword: async (passwordData) => {
    const response = await api.post('/change-password/', passwordData);
    return response.data;
  },

  getInvoiceDetail: async (invoiceId) => {
    const response = await api.get(`/owner/invoices/${invoiceId}/`);
    return response.data;
  },

  approveInvoice: async (invoiceId, approvalData) => {
    const response = await api.post(`/owner/invoices/${invoiceId}/approve/`, approvalData);
    return response.data;
  },

  rejectInvoice: async (invoiceId, rejectData) => {
    const response = await api.post(`/owner/invoices/${invoiceId}/reject/`, rejectData);
    return response.data;
  },

  // Inventory
  getInventory: async () => {
    const response = await api.get('/owner/inventory/');
    return response.data;
  },

  getInventorySummary: async () => {
    const response = await api.get('/owner/inventory/summary/');
    return response.data;
  },

  getInventoryMedicineDetail: async (medicineId) => {
    const response = await api.get(`/owner/inventory/${medicineId}/`);
    return response.data;
  },

  // Update medicine/inventory (PATCH)
  updateMedicine: async (medicineId, medicineData) => {
    const response = await api.patch(`/owner/inventory/${medicineId}/`, medicineData);
    return response.data;
  },

  // Delete medicine/inventory (DELETE)
  deleteMedicine: async (medicineId) => {
    const response = await api.delete(`/owner/inventory/${medicineId}/`);
    return response.data;
  },

  // Sales
  getSalesDashboard: async (params = {}) => {
    const response = await api.get('/owner/sales/', { params });
    return response.data;
  },

  getSalesSummary: async (params = {}) => {
    const response = await api.get('/owner/sales/summary/', { params });
    return response.data;
  },

  getSalesDailyTrend: async (params = {}) => {
    const response = await api.get('/owner/sales/daily-trend/', { params });
    return response.data;
  },

  getSalesPaymentDistribution: async (params = {}) => {
    const response = await api.get('/owner/sales/payment-distribution/', { params });
    return response.data;
  },

  exportSales: async (filters = {}) => {
    const response = await api.get('/owner/sales/export/', { params: filters });
    return response.data;
  },

  // Tenants
  getTenants: async () => {
    const response = await api.get('/owner/tenants/');
    return response.data;
  },

  switchTenant: async (tenantData) => {
    const response = await api.post('/owner/tenants/switch/', tenantData);
    return response.data;
  },

  // Settings
  getSettingsOverview: async () => {
    const response = await api.get('/owner/settings/');
    return response.data;
  },

  getSettingsConsolidated: async () => {
    const response = await api.get('/owner/settings/consolidated/');
    return response.data;
  },

  getPharmacySettings: async () => {
    const response = await api.get('/owner/settings/pharmacy/');
    return response.data;
  },

  updatePharmacySettings: async (settingsData) => {
    const response = await api.patch('/owner/settings/pharmacy/', settingsData);
    return response.data;
  },

  getPharmacies: async () => {
    const response = await api.get('/owner/settings/pharmacies/');
    return response.data;
  },

  // Reports
  getReportsDashboard: async () => {
    const response = await api.get('/owner/reports/');
    return response.data;
  },

  getUserManagementReport: async () => {
    const response = await api.get('/owner/reports/user-management/');
    return response.data;
  },

  getUserManagementReportSummary: async () => {
    const response = await api.get('/owner/reports/user-management/summary/');
    return response.data;
  },

  // Partial Payments
  getPartialPayments: async () => {
    const response = await api.get('/owner/partial-payments/');
    return response.data;
  },

  getPartialPaymentsSummary: async () => {
    const response = await api.get('/owner/partial-payments/summary/');
    return response.data;
  },

  approvePartialPayment: async (invoiceId, approvalData) => {
    const response = await api.post(`/owner/partial-payments/${invoiceId}/approve/`, approvalData);
    return response.data;
  },

  rejectPartialPayment: async (invoiceId, rejectData) => {
    const response = await api.post(`/owner/partial-payments/${invoiceId}/reject/`, rejectData);
    return response.data;
  },
  createPharmacy: async (pharmacyData) => {
    const response = await api.post('/owner/settings/pharmacies/', pharmacyData);
    return response.data;
  },

};
