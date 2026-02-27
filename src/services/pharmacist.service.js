import api from './api';

export const pharmacistService = {
  // Dashboard
  getDashboard: async () => {
    const response = await api.get('/pharmacist/dashboard/');
    return response.data;
  },

  // Pending Invoices
  getPendingInvoices: async () => {
    const response = await api.get('/pharmacist/pending-invoices/');
    return response.data;
  },

  // Recent Approvals
  getRecentApprovals: async () => {
    const response = await api.get('/pharmacist/recent-approvals/');
    return response.data;
  },

  // Invoices
  getInvoicesList: async (filters = {}) => {
    const response = await api.get('/pharmacist/invoices/', { params: filters });
    return response.data;
  },

  getInvoiceDetail: async (invoiceId) => {
    const response = await api.get(`/pharmacist/invoices/${invoiceId}/`);
    return response.data;
  },

  getInvoicesSummary: async () => {
    const response = await api.get('/pharmacist/invoices/summary/');
    return response.data;
  },

  approveInvoice: async (invoiceId, approvalData) => {
    const response = await api.post(`/pharmacist/invoices/${invoiceId}/approve/`, approvalData);
    return response.data;
  },

  // Payment Approvals
  getPaymentApprovals: async () => {
    const response = await api.get('/pharmacist/payment-approvals/');
    return response.data;
  },

  approveInvoicePayment: async (invoiceId, paymentData) => {
    const response = await api.post(`/pharmacist/invoices/${invoiceId}/payment/approve/`, paymentData);
    return response.data;
  },

  // Quick Stats
  getQuickStats: async () => {
    const response = await api.get('/pharmacist/quick-stats/');
    return response.data;
  },
  getNotifications:
    async () => {
      const response = await api.get('/pharmacist/notifications/');
      return response.data;
    },

  // Partial Payments
  getPartialPayments: async () => {
    const response = await api.get('/pharmacist/partial-payments/');
    return response.data;
  },

  getPartialPaymentsSummary: async () => {
    const response = await api.get('/pharmacist/partial-payments/summary/');
    return response.data;
  },

  approvePartialPayment: async (invoiceId, approvalData) => {
    const response = await api.post(`/pharmacist/partial-payments/${invoiceId}/approve/`, approvalData);
    return response.data;
  },

  rejectPartialPayment: async (invoiceId, rejectData) => {
    const response = await api.post(`/pharmacist/partial-payments/${invoiceId}/reject/`, rejectData);
    return response.data;
  },

  // Approval History
  getApprovalHistory: async (filters = {}) => {
    const response = await api.get('/pharmacist/approval-history/', { params: filters });
    return response.data;
  },

  getApprovalHistorySummary: async () => {
    const response = await api.get('/pharmacist/approval-history/summary/');
    return response.data;
  },

  exportApprovalHistory: async (filters = {}) => {
    const response = await api.get('/pharmacist/approval-history/export/', { params: filters });
    return response.data;
  },

  searchApprovalHistory: async (searchQuery) => {
    const response = await api.get('/pharmacist/approval-history/search/', { params: { q: searchQuery } });
    return response.data;
  },
};
