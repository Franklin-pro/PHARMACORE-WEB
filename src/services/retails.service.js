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
  getInsuranceSales: async () => {
    const response = await api.get('/retails/insurance-sales/');
    return response.data;
  },
  getLowStock: async () => {
    const response = await api.get('/retails/low-stock/');
    return response.data;
  },
  updateMedicine: async (medicineId, medicineData) => {
    const response = await api.patch(`/retails/medicines/${medicineId}/`, medicineData);
    return response.data;
  },
  deleteMedicine: async (medicineId) => {
    const response = await api.delete(`/retails/medicines/${medicineId}/`);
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

  // Reports
  getReports: async (startDate, endDate) => {
    const params = {
      start_date: startDate,
      end_date: endDate,
    };

    const response = await api.get('/retails/reports', { params });
    return response.data;
  },

  approveInsurance: async (saleId, data) => {
  const response = await api.post(`/retails/sales/${saleId}/approve-insurance/`, data);
  return response.data;
},

// Reject insurance claim
rejectInsurance: async (saleId, data) => {
  const response = await api.post(`/retails/sales/${saleId}/reject-insurance/`, data);
  return response.data;
},

  // Download PDF Report
  downloadReport: async (format = 'pdf', startDate, endDate) => {
    const params = {
      format,
    };

    if (startDate) {
      params.start_date = startDate;
    }
    if (endDate) {
      params.end_date = endDate;
    }

    const response = await api.get('/retails/reports/download/', {
      params,
      responseType: 'blob',
    });

    return response.data;
  },
};
