import api from './api';

export const subscriptionPaymentService = {
  // Initiate MTN Mobile Money payment
  initiatePayment: async (planId, billingCycle, phoneNumber, email) => {
    try {
      const response = await api.post('/subscriptions/payment/', {
        planId: planId,
        billing_cycle: billingCycle,
        phone_number: phoneNumber,
        email: email
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Verify payment status
  verifyPayment: async (transactionId) => {
    try {
      const response = await api.get(`/subscriptions/payment-status/${transactionId}/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get payment history
  getPaymentHistory: async () => {
    try {
      const response = await api.get('/subscriptions/history/');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};
