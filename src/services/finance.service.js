import api from './api';

export const financeService = {
  // Create expense (OWNER, ACCOUNTANT)
  createExpense: async (expenseData) => {
    const response = await api.post('/finance/expenses', expenseData);
    return response.data;
  },

  // Get payment requests (ACCOUNTANT, STORE_KEEPER)
  getPaymentRequests: async () => {
    const response = await api.get('/finance/payments');
    return response.data;
  },

  // Create payment request (STORE_KEEPER)
  createPaymentRequest: async (paymentData) => {
    const response = await api.post('/payments', paymentData);
    return response.data;
  },

  // Confirm payment (ACCOUNTANT)
  confirmPayment: async (id, paymentType = 'IMMEDIATE') => {
    const response = await api.put(`/finance/payments/${id}/confirm`, {
      payment_type: paymentType
    });
    return response.data;
  },

  // Approve payment (ACCOUNTANT)
  approvePayment: async (id, approvalData = {}) => {
    const response = await api.put(`/finance/payments/${id}/confirm`, approvalData);
    return response.data;
  },

  // Reject payment (ACCOUNTANT)
  rejectPayment: async (id) => {
    const response = await api.put(`/finance/payments/${id}/reject`);
    return response.data;
  },

  // Send payment reminder (ACCOUNTANT)
  sendPaymentReminder: async (id, reminderData) => {
    const response = await api.post(`/finance/payments/${id}/reminder`, reminderData);
    return response.data;
  },

  // Pharmacist approval (PHARMACIST)
  pharmacistApproval: async (id, approvalData) => {
    const response = await api.put(`/finance/sales/${id}/approve`, approvalData);
    return response.data;
  },

  // Get notifications
  getNotifications: async () => {
    const response = await api.get('/finance/approvals');
    return response.data;
  },

  getHistory: async() => {
    const response = await api.get('/finance/history');
    return response.data;
  },

  // Get profit/loss report (OWNER, ACCOUNTANT)
  getProfitLoss: async (startDate, endDate) => {
    const response = await api.get('/finance/reports/profit-loss', {
      params: { startDate, endDate }
    });
    return response.data;
  },

  // Get expense report (OWNER, ACCOUNTANT)
  getExpenseReport: async (startDate, endDate) => {
    const response = await api.get('/finance/reports/expenses', {
      params: { startDate, endDate }
    });
    return response.data;
  }
};