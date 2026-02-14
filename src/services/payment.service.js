import api from './api';

export const paymentService = {
  // Get all payment requests
  getPaymentRequests: () => api.get('/finance/sales/approvals'),

  // Approve all payment requests
  approveAllPayments: () => api.put('/payments/approve-all'),
// Approve payment (full payment)
  approvePayment: (id, data) => api.put(`/finance/sales/${id}/approve`, data),
  markAsPaid: (invoice_id) => api.post(`/invoices/${invoice_id}/pay`),
  
// Bulk approve payments
bulkApprovePayments: (paymentIds) => api.put('/payments/bulk-approve', { paymentIds }),
  // Reject a payment request with reason
  rejectPayment: (paymentId, data) => api.put(`/payments/${paymentId}/reject`, data),

  // Send reminder for pending payment
  sendReminder: (paymentId, data) => api.post(`/payments/${paymentId}/reminder`, data),

  // Get payment by ID
  getPaymentById: (paymentId) => api.get(`/payments/${paymentId}`),

  // Create new payment request
  createPayment: (data) => api.post('/payments', data),

  // Update payment
  updatePayment: (paymentId, data) => api.put(`/payments/${paymentId}`, data),

  // Delete payment
  deletePayment: (paymentId) => api.delete(`/payments/${paymentId}`)
};