import api from './api';

export const storekeeperService = {

  recordMedicine: async (medicineData) => {
    const response = await api.post('/storekeeper/inventory/', medicineData);
    return response.data;
  },

  recordImportedMedicine: async (medicineData) => {
    const response = await api.post('/storekeeper/inventory/', medicineData);
    return response.data;
  },

  // Inventory
  getInventory: async () => {
    const response = await api.get('/storekeeper/inventory/');
    return response.data;
  },

  getBatchMovements: async (batchId) => {
    const response = await api.get(`/stock/batches/${batchId}/movements/`);
    return response.data;
  },

  adjustBatchStock: async (batchId, adjustment) => {
    const response = await api.post(`/stock/batches/${batchId}/adjust/`, adjustment);
    return response.data;
  },

  transferBatchStock: async (batchId, transfer) => {
    const response = await api.post(`/stock/batches/${batchId}/transfer/`, transfer);
    return response.data;
  },

  // Expiry Alerts
  getExpiryAlerts: async () => {
    const response = await api.get('/storekeeper/expiry-alerts/');
    return response.data;
  },
  getNotifications: async ()=>
  {
    const response = await api.get('/storekeeper/notifications/');
    return response.data;
  },

  getExpiryAlertsSummary: async () => {
    const response = await api.get('/storekeeper/expiry-alerts/summary/');
    return response.data;
  },

  getCriticalExpiryAlerts: async () => {
    const response = await api.get('/storekeeper/expiry-alerts/critical/');
    return response.data;
  },

  getExpiredBatches: async () => {
    const response = await api.get('/storekeeper/expiry-alerts/expired/');
    return response.data;
  },

  // Sales
  getPendingSales: async () => {
    const response = await api.get('/storekeeper/sales/pending/');
    return response.data;
  },

  approveSale: async (saleId, approvalData) => {
    const response = await api.post(`/storekeeper/sales/${saleId}/approve/`, approvalData);
    return response.data;
  },

  rejectSale: async (saleId, rejectData) => {
    const response = await api.post(`/storekeeper/sales/${saleId}/reject/`, rejectData);
    return response.data;
  },
};
