import api from './api';

export const cashierService = {
  // Dashboard
  getDashboard: async () => {
    const response = await api.get('/cashier/dashboard/');
    return response.data;
  },

  // Stock Alerts
  getStockAlerts: async () => {
    const response = await api.get('/cashier/stock-alerts/');
    return response.data;
  },
  getNotification: async () => {
    const response = await api.get('/cashier/notifications/');
    return response.data;
  },

  getNotifications: async () => {
    const response = await api.get('/cashier/notifications/');
    return response.data;
  },

  // Medicines
  getMedicines: async () => {
    const response = await api.get('/cashier/medicines/');
    return response.data;
  },

  getAvailableBatches: async () => {
    const response = await api.get('/batches/available');
    return response.data;
  },

  // Inventory
  getInventory: async () => {
    const response = await api.get('/cashier/inventory/');
    return response.data;
  },

  // Pending Requests
  getPendingRequests: async () => {
    const response = await api.get('/cashier/pending-requests/');
    return response.data;
  },

  // Expiry Alerts
  getExpiryAlerts: async () => {
    const response = await api.get('/cashier/expiry-alerts/');
    return response.data;
  },

  // Sales
  createSale: async (saleData) => {
    const response = await api.post('/cashier/sales/', saleData);
    return response.data;
  },

  getSalesList: async (filters = {}) => {
    const response = await api.get('/cashier/sales/list/', { params: filters });
    return response.data;
  },

  getSaleDetail: async (saleId) => {
    const response = await api.get(`/cashier/sales/${saleId}`);
    return response.data;
  },

  // History
  getHistorySummary: async () => {
    const response = await api.get('/cashier/history/summary/');
    return response.data;
  },

  getHistorySales: async (filters = {}) => {
    const response = await api.get('/cashier/history/sales/', { params: filters });
    return response.data;
  },

  getHistoryChartData: async () => {
    const response = await api.get('/cashier/history/chart-data/');
    return response.data;
  },

  getHistoryCompleted: async () => {
    const response = await api.get('/cashier/history/completed/');
    return response.data;
  },

  getHistoryPartialPayments: async () => {
    const response = await api.get('/cashier/history/partial-payments/');
    return response.data;
  },

  getHistoryStockRequests: async () => {
    const response = await api.get('/cashier/history/stock-requests/');
    return response.data;
  },
};
