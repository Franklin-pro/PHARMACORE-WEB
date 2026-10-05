import api from './api';

export const stockService = {
  // Add stock (OWNER, STORE_KEEPER)
  addStock: async (stockData) => {
    const response = await api.post('/stock/in', stockData);
    return response.data;
  },

  // Create stock request (CASHIER)
  createRequest: async (requestData) => {
    const response = await api.post('/stock/requests', requestData);
    return response.data;
  },

  // Get stock requests (STORE_KEEPER, OWNER)
  getRequests: async () => {
    const response = await api.get('/stock/requests');
    return response.data;
  },

  // Approve stock request (STORE_KEEPER)
  approveRequest: async (id, comment) => {
    const response = await api.put(`/stock/requests/${id}/approve`, { comment });
    return response.data;
  },

  // Reject stock request (STORE_KEEPER / WHOLESALE)
  rejectRequest: async (id, comment) => {
    const response = await api.put(`/stock/requests/${id}/reject`, { comment });
    return response.data;
  },

  // Retail -> Wholesale transfer features
  getWholesaleInventory: async () => {
    try {
      const response = await api.get('/retails/wholesale-catalog');
      return response.data;
    } catch (error) {
      const fallback = await api.get('/cashier/inventory/');
      return fallback.data;
    }
  },

  getRetailRequests: async () => {
    try {
      const response = await api.get('/retail-wholesale/requests/');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch retail-wholesale requests, trying fallback endpoint...', error);
      throw error;
    }
  },

  getAllTransferRequests: async () => {
    const response = await api.get('/retail-wholesale/requests/');
    return response.data;
  },

  createTransferRequest: async (requestData) => {
    try {
      const response = await api.post('/retail-wholesale/requests/', requestData);
      return response.data;
    } catch (error) {
      console.error('Failed to create transfer request, trying fallback endpoint...', error);
      throw error;
    }
  },

  approveTransferRequest: async (id, payload = {}) => {
    try {
      const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
      const response = await api.post(`/retail-wholesale/requests/${id}/decision/`, payload, isFormData
        ? {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
        : undefined);
      return response.data;
    } catch (error) {
      const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
      const fallback = await api.post(`/stock/requests/${id}/approve`, payload, isFormData
        ? {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
        : undefined);
      return fallback.data;
    }
  },

  rejectTransferRequest: async (id, payload = {}) => {
    try {
      const response = await api.post(`/retail-wholesale/requests/${id}/decision/`, payload);
      return response.data;
    } catch (error) {
      const fallback = await api.post(`/stock/requests/${id}/reject`, payload);
      return fallback.data;
    }
  },

  // Get batches
  getBatches: async () => {
    const response = await api.get('/stock/batches');
    return response.data;
  }
};
