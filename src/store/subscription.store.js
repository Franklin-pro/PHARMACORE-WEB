import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useSubscriptionStore = create(
  persist(
    (set, get) => ({
      // Subscription state
      currentPlan: null,
      subscriptionStatus: 'inactive', // active, trial, expired
      trialDaysRemaining: 0,
      trialEndDate: null,
      subscriptionStartDate: null,
      subscriptionEndDate: null,
      
      // Feature flags
      features: {},
      limits: {
        users: 0,
        branches: 0,
        medicines: 0,
        transactions: 0,
      },
      
      // Loading states
      loading: false,
      error: null,
      
      // Actions
      setSubscriptionData: (data) => set({
        currentPlan: data.plan,
        subscriptionStatus: data.status,
        trialDaysRemaining: data.trialDaysRemaining,
        trialEndDate: data.trialEndDate,
        subscriptionStartDate: data.subscriptionStartDate,
        subscriptionEndDate: data.subscriptionEndDate,
        features: data.features || {},
        limits: data.limits || {},
        error: null,
      }),

      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),

      // Feature checking
      hasFeature: (featureName) => {
        const { features } = get();
        return features[featureName] === true;
      },

      // Limit checking
      getLimitStatus: (limitName) => {
        const { limits } = get();
        return limits[limitName] || 0;
      },

      // Check if trial is active
      isTrialActive: () => {
        const { subscriptionStatus, trialDaysRemaining } = get();
        return subscriptionStatus === 'trial' && trialDaysRemaining > 0;
      },

      // Check if subscription is expired
      isExpired: () => {
        const { subscriptionStatus } = get();
        return subscriptionStatus === 'expired';
      },

      // Check if subscription is active
      isActive: () => {
        const { subscriptionStatus } = get();
        return subscriptionStatus === 'active';
      },

      // Check if can use feature
      canUseFeature: (featureName) => {
        const { subscriptionStatus, features } = get();
        if (subscriptionStatus === 'expired') return false;
        return features[featureName] === true;
      },

      // Check if approaching limit
      isApproachingLimit: (limitName, current) => {
        const { limits } = get();
        const limit = limits[limitName];
        if (!limit || limit === 0) return false;
        return current >= limit * 0.8; // 80% threshold
      },

      // Check if at limit
      isAtLimit: (limitName, current) => {
        const { limits } = get();
        const limit = limits[limitName];
        if (!limit || limit === 0) return false;
        return current >= limit;
      },

      // Reset store
      reset: () => set({
        currentPlan: null,
        subscriptionStatus: 'inactive',
        trialDaysRemaining: 0,
        trialEndDate: null,
        subscriptionStartDate: null,
        subscriptionEndDate: null,
        features: {},
        limits: { users: 0, branches: 0, medicines: 0, transactions: 0 },
        loading: false,
        error: null,
      }),
    }),
    {
      name: 'subscription-store',
      partialize: (state) => ({
        currentPlan: state.currentPlan,
        subscriptionStatus: state.subscriptionStatus,
        trialDaysRemaining: state.trialDaysRemaining,
        trialEndDate: state.trialEndDate,
        subscriptionStartDate: state.subscriptionStartDate,
        subscriptionEndDate: state.subscriptionEndDate,
        features: state.features,
        limits: state.limits,
      }),
    }
  )
);

export default useSubscriptionStore;
