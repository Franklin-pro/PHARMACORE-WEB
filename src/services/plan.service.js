import api from './api';

const toSnakeCasePayload = (payload = {}) => {
  const normalized = { ...payload };

  if (normalized.planId !== undefined && normalized.plan_id === undefined) {
    normalized.plan_id = normalized.planId;
  }
  if (normalized.promoCode !== undefined && normalized.promo_code === undefined) {
    normalized.promo_code = normalized.promoCode;
  }
  if (normalized.paymentMethod !== undefined && normalized.payment_method === undefined) {
    normalized.payment_method = normalized.paymentMethod;
  }
  if (normalized.billingCycle !== undefined && normalized.billing_cycle === undefined) {
    normalized.billing_cycle = normalized.billingCycle;
  }
  if (normalized.transactionId !== undefined && normalized.transaction_id === undefined) {
    normalized.transaction_id = normalized.transactionId;
  }
  if (normalized.phoneNumber !== undefined && normalized.phone_number === undefined) {
    normalized.phone_number = normalized.phoneNumber;
  }

  delete normalized.planId;
  delete normalized.promoCode;
  delete normalized.paymentMethod;
  delete normalized.billingCycle;
  delete normalized.transactionId;
  delete normalized.phoneNumber;

  return normalized;
};

export const planService = {
  // Fetch available plans - shows all plans regardless of tenant type
  getPlans: async (tenantType = 'retail', billingCycle = 'monthly') => {
    try {
      const response = await api.get('/pricing/plans');
      
      if (response.data.success) {
        // Show all plans - don't filter by tenant type on pricing page
        const allPlans = response.data.data.plans || response.data.data;
        
        // Transform plans to match UI component expectations
        const transformedPlans = allPlans.map(plan => ({
          id: plan.id,
          name: plan.name,
          description: plan.description,
          type: plan.type,
          pricing: {
            monthly: {
              amount: plan.pricing?.monthly?.amount || 0,
              currency: plan.pricing?.monthly?.currency || 'RWF',
              display: plan.pricing?.monthly?.display || `RWF ${plan.pricing?.monthly?.amount || 0}/month`
            },
            annual: plan.pricing?.annual ? {
              amount: plan.pricing.annual.amount,
              currency: plan.pricing.annual.currency || 'RWF',
              monthly_equivalent: plan.pricing.annual.monthly_equivalent,
              savings: plan.pricing.annual.savings,
              display: plan.pricing.annual.display || `RWF ${plan.pricing.annual.amount}/year`,
              savings_display: plan.pricing.annual.savings_display || `Save RWF ${plan.pricing.annual.savings}`
            } : null
          },
          price: plan.pricing?.monthly?.amount || 0,
          currency: plan.pricing?.monthly?.currency || 'RWF',
          interval: 'month',
          limits: plan.limits || {
            max_users: plan.max_users,
            max_branches: plan.max_branches,
          },
          features: Object.entries(plan.features || {}).map(([key, enabled]) => ({
            name: key.replace(/_/g, ' ').split(' ')
              .map(word => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' '),
            included: enabled,
          })),
          highlights: [],
          recommended: plan.recommended || false,
        }));
        
        return {
          success: true,
          data: transformedPlans
        };
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching plans:', error);
      throw error.response?.data || error.message;
    }
  },

  // Get all plans
  getAllPlans: async () => {
    try {
      const response = await api.get('/subscriptions/plans/');
      return response.data;
    } catch (error) {
      console.error('Error fetching all plans:', error);
      throw error.response?.data || error.message;
    }
  },

  // Get single plan details
  getPlanDetails: async (planId) => {
    try {
      const response = await api.get(`/subscriptions/plans/${planId}/`);
      return response.data;
    } catch (error) {
      console.error('Error fetching plan details:', error);
    }
  },

  // Get plan comparison
  getPlanComparison: async () => {
    try {
      const response = await api.get('/pricing/compare/');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Calculate upgrade cost
  calculateUpgradeCost: async (targetPlanId) => {
    try {
      const response = await api.get('/pricing/calculate-upgrade/', {
        params: { targetPlanId }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get plan recommendation
  getRecommendation: async (params = {}) => {
    try {
      const response = await api.get('/pricing/recommend/', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get pricing FAQ
  getPricingFAQ: async () => {
    try {
      const response = await api.get('/pricing/faq/');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};

export const subscriptionService = {
  // Get current subscription
  getSubscription: async () => {
    try {
      const response = await api.get('/subscriptions/plans/');
      console.log("response:",response)
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get subscription history
  getSubscriptionHistory: async () => {
    try {
      const response = await api.get('/subscriptions/history/');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Upgrade subscription
  upgradeSubscription: async (planId, options = {}) => {
    try {
      const payload = toSnakeCasePayload(
        typeof options === 'string' ? { promo_code: options } : options
      );

      const response = await api.post('/subscriptions/upgrade/', {
        plan_id: planId,
        ...payload,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Downgrade subscription
  downgradeSubscription: async (planId, reason = '') => {
    try {
      const response = await api.post('/subscriptions/downgrade/', toSnakeCasePayload({
        plan_id: planId,
        reason,
      }));
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Cancel subscription
  cancelSubscription: async (reason = '') => {
    try {
      const response = await api.post('/subscriptions/cancel/', { reason });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Renew trial
  renewTrial: async () => {
    try {
      const response = await api.post('/subscriptions/trial/renew/');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Extend trial period
  extendTrial: async (subscriptionId, days) => {
    try {
      const response = await api.post(`/subscriptions/${subscriptionId}/extend-trial/`, {
        days
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get trial status
  getTrialStatus: async () => {
    try {
      const response = await api.get('/subscriptions/trial/status/');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get feature limits
  getFeatureLimits: async () => {
    try {
      const response = await api.get('/subscriptions/limits/');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Check feature availability
  hasFeature: async (featureName) => {
    try {
      const response = await api.get(`/subscriptions/features/${encodeURIComponent(featureName)}/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get usage statistics
  getUsageStats: async () => {
    try {
      const response = await api.get('/subscriptions/usage/');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Process payment
  processPayment: async (planId, paymentDetails) => {
    try {
      const response = await api.post('/subscriptions/payment/', toSnakeCasePayload({
        plan_id: planId,
        ...paymentDetails,
      }));
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Check payment status
  getPaymentStatus: async (transactionId) => {
    try {
      const response = await api.get(`/subscriptions/payment-status/${transactionId}/`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Get invoices
  getInvoices: async () => {
    try {
      const response = await api.get('/subscriptions/invoices/');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  // Download invoice
  downloadInvoice: async (invoiceId) => {
    try {
      const response = await api.get(`/subscriptions/invoices/${invoiceId}/download/`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};
