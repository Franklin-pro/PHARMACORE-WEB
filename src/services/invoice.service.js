import api from './api';

export const invoiceService = {
  // Get all invoices
  getInvoices: () => api.get('/invoices'),

  // Get pending invoice payments
  getPendingPayments: () => api.get('/invoices/payments/pending'),
  markAsPaid: (id) => api.post(`/invoices/${id}/pay`),
    // Add partial payment to invoice
  addPartialPayment: async (invoiceId, paymentData) => {
    return await api.post(`/invoices/${invoiceId}/pay`, paymentData);
  },

  // Get invoice payment history
  getInvoicePayments: async (invoiceId) => {
    return await api.get(`/invoices/${invoiceId}/payments`);
  },

  // Create new invoice
  createInvoice: (data) => api.post('/invoices', data),
  sendReminder :(invoiceId) => api.post(`/invoices/${invoiceId}/reminder`),


  // Create payment for invoice
  createPayment: (data) => api.post('/invoices/payments', data),

  // Approve invoice payment
  approveInvoicePayment: (invoiceId, data = {}) => api.put(`/invoices/payments/${invoiceId}/approve`, data),

  // Approve all invoice payments
  approveAllInvoicePayments: () => api.put('/invoices/payments/approve-all')
};