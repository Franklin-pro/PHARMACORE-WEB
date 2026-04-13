import api from './api';

export const retailsService = {
  // Medicine management
  createMedicine: async (medicineData) => {
    const response = await api.post('/retails/medicines', medicineData);
    return response.data;
  },
  getMedicines: async () => {
    const response = await api.get('/retails/medicines');
    return response.data;
  },

  // Sales management
  createSale: async (saleData) => {
    const response = await api.post('/retails/sales', saleData);
    return response.data;
  },
  getSales: async () => {
    const response = await api.get('/retails/sales');
    return response.data;
  },
  getInsuranceSales: async () => {
    const response = await api.get('/retails/insurance-sales');
    return response.data;
  },

  // Expense management
  createExpense: async (expenseData) => {
    const response = await api.post('/retails/expenses', expenseData);
    return response.data;
  },
  getExpenses: async () => {
    const response = await api.get('/retails/expenses');
    return response.data;
  },
  getExpenseDetail: async (expenseId) => {
    const response = await api.get(`/retails/expenses/${expenseId}/`);
    return response.data;
  },
  updateExpense: async (expenseId, expenseData) => {
    const response = await api.put(`/retails/expenses/${expenseId}/`, expenseData);
    return response.data;
  },
  deleteExpense: async (expenseId) => {
    const response = await api.delete(`/retails/expenses/${expenseId}/`);
    return response.data;
  },

  // Stock management
  addStock: async (stockData) => {
    const response = await api.post('/retails/stock', stockData);
    return response.data;
  },
  getExpiringMedicines: async () => {
    const response = await api.get('/retails/expiring-medicines');
    return response.data;
  },
  getLowStock: async () => {
    const response = await api.get('/retails/low-stock');
    return response.data;
  },

  // Dashboard
  getDashboard: async () => {
    const response = await api.get('/retails/dashboard');
    return response.data;
  },
 // In retails.service.js
getReports: async (startDate, endDate) => {
  const params = {
    start_date: startDate,
    end_date: endDate,
  };

  const response = await api.get('/retails/reports', { params });
  return response.data;
},
};