import api from './api';

export const salesService = {
  getAll: async () => {
    const response = await api.get('/sales');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/sales/${id}`);
    return response.data;
  },

  create: async (data) => {
    const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    const saleData = { ...data, invoice_number: invoiceNumber };
    const response = await api.post('/sales/add', saleData);
    return response.data;
  },

  getReport: async (startDate, endDate) => {
    const response = await api.get('/sales/report', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  getDailySales: async () => {
    const response = await api.get('/sales/daily');
    return response.data;
  },
};
