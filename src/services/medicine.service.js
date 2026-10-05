import api from './api';

export const medicineService = {
  getAll: async () => {
    const response = await api.get('/medicines');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/medicines/${id}`);
    return response.data;
  },

  getAvailable: async () => {
    const response = await api.get('/medicines/available');
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/medicines', data);
    return response.data;
  },

  createWithStock: async (data) => {
    const response = await api.post('/medicines/with-stock', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/retails/medicines/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/retails/medicines/${id}`);
    return response.data;
  },

  getExpiring: async (days = 30) => {
    const response = await api.get(`/medicines/expiring?days=${days}`);
    return response.data;
  },

  getLowStock: async (threshold = 10) => {
    const response = await api.get(`/medicines/low-stock?threshold=${threshold}`);
    return response.data;
  },
};
