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

  // Get batches
  getBatches: async () => {
    const response = await api.get('/stock/batches');
    return response.data;
  }
};