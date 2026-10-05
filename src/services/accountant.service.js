import api from './api';

export const accountantService = {
  // Invoices
  getInvoices: async () => {
    const response = await api.get('/accountant/invoices/');
    return response.data;
  },

  getInvoiceDetail: async (saleId) => {
    const response = await api.get(`/accountant/invoices/${saleId}/`);
    return response.data;
  },

  approveInvoice: async (saleId, approvalData) => {
    const response = await api.post(`/accountant/invoices/${saleId}/approve/`, approvalData);
    return response.data;
  },

  recordPartialPayment: async (saleId, paymentData) => {
    const response = await api.post(`/accountant/invoices/${saleId}/partial-payment/`, paymentData);
    return response.data;
  },

  markInvoiceAsPaid: async (saleId, paidData) => {
    const response = await api.post(`/accountant/invoices/${saleId}/mark-paid/`, paidData);
    return response.data;
  },

  getInvoicesSummary: async () => {
    const response = await api.get('/accountant/invoices/summary/');
    return response.data;
  },
  sendReminder: async (saleId, reminderData = {})=>{
const response = await api.post(`/accountant/invoices/${saleId}/reminders/send/`, reminderData)
    
    return response.data;
  } ,

  getInvoicesReport: async (filters = {}) => {
    const response = await api.get('/accountant/invoices/report/', { params: filters });
    return response.data;
  },

  // Sales
  getSalesSummary: async () => {
    const response = await api.get('/accountant/sales/summary/');
    return response.data;
  },

  getSalesDailyTrend: async (filters = {}) => {
    const response = await api.get('/accountant/sales/daily-trend/', { params: filters });
    return response.data;
  },

  getSalesPaymentDistribution: async () => {
    const response = await api.get('/accountant/sales/payment-distribution/');
    return response.data;
  },

  exportSales: async (filters = {}) => {
    const response = await api.get('/accountant/sales/export/', { params: filters });
    return response.data;
  },

  // Expenses
  getExpenses: async () => {
    const response = await api.get('/accountant/expenses/');
    return response.data;
  },

  createExpense: async (expenseData) => {
    const response = await api.post('/accountant/expenses/', expenseData);
    return response.data;
  },

  getExpenseDetail: async (expenseId) => {
    const response = await api.get(`/accountant/expenses/${expenseId}/`);
    return response.data;
  },

  updateExpense: async (expenseId, expenseData) => {
    const response = await api.put(`/accountant/expenses/${expenseId}/`, expenseData);
    return response.data;
  },

  deleteExpense: async (expenseId) => {
    const response = await api.delete(`/accountant/expenses/${expenseId}/`);
    return response.data;
  },

  getExpensesSummary: async () => {
    const response = await api.get('/accountant/expenses/summary/');
    return response.data;
  },

  // Reports
  getFinancialReport: async (filters = {}) => {
    const response = await api.get('/accountant/reports/financial/', { params: filters });
    return response.data;
  },

  getInventoryReport: async (filters = {}) => {
    const response = await api.get('/accountant/reports/inventory/', { params: filters });
    return response.data;
  },

  getSalesReport: async (filters = {}) => {
    const response = await api.get('/accountant/reports/sales/', { params: filters });
    return response.data;
  },

  exportReport: async (reportType, filters = {}) => {
    const response = await api.get('/accountant/reports/export/', { params: { ...filters, type: reportType } });
    return response.data;
  },

  // Dashboard
  getDashboard: async () => {
    const response = await api.get('/accountant/dashboard/');
    return response.data;
  },

  // Notifications
  getNotifications: async () => {
    const response = await api.get('/accountant/notifications/');
    return response.data;
  },

  markNotificationAsRead: async (notificationId) => {
    const response = await api.post(`/accountant/notifications/${notificationId}/read/`);
    return response.data;
  },

  markAllNotificationsAsRead: async () => {
    const response = await api.post('/accountant/notifications/read-all/');
    return response.data;
  },

  // Approved Sales
  getApprovedSales: async () => {
    const response = await api.get('/accountant/approved-sales/');
    return response.data;
  },

  // Analytics
  getAnalytics: async () => {
    const response = await api.get('/accountant/analytics/');
    return response.data;
  },

  getAnalyticsKPIs: async () => {
    const response = await api.get('/accountant/analytics/kpis/');
    return response.data;
  },

  getAnalyticsTrends: async (filters = {}) => {
    const response = await api.get('/accountant/analytics/trends/', { params: filters });
    return response.data;
  },

  getAnalyticsForecasts: async (filters = {}) => {
    const response = await api.get('/accountant/analytics/forecasts/', { params: filters });
    return response.data;
  },

  getAnalyticsInsights: async () => {
    const response = await api.get('/accountant/analytics/insights/');
    return response.data;
  },

  // Dashboard Payments
  getDashboardPayments: async () => {
    const response = await api.get('/accountant/dashboard-payments/');
    return response.data;
  },

  getPendingPartialPayments: async () => {
    const response = await api.get('/accountant/pending-partial-payments/');
    return response.data;
  },

  getOverduePayments: async () => {
    const response = await api.get('/accountant/overdue-payments/');
    return response.data;
  },

  getTotalPaidAmount: async () => {
    const response = await api.get('/accountant/total-paid-amount/');
    return response.data;
  },

  getSelectedForInvoice: async () => {
    const response = await api.get('/accountant/selected-for-invoice/');
    return response.data;
  },

  getPaymentRequests: async () => {
    const response = await api.get('/accountant/payment-requests/');
    return response.data;
  },

  getQuickStats: async () => {
    const response = await api.get('/accountant/quick-stats/');
    return response.data;
  },
};
