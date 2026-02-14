import { useEffect } from 'react';
import useSubscriptionStore from '../store/subscription.store';
import { subscriptionService } from '../services/plan.service';

/**
 * Hook to initialize and manage subscription throughout app lifecycle
 */
export const useSubscriptionInitialization = () => {
  const { setSubscriptionData, setLoading, setError } = useSubscriptionStore();

  useEffect(() => {
    const initSubscription = async () => {
      try {
        setLoading(true);
        
        // Add timeout - don't wait more than 5 seconds
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);

        try {
          const response = await subscriptionService.getSubscription();
          clearTimeout(timeoutId);

          if (response?.success) {
            setSubscriptionData(response.data);
          }
        } catch (err) {
          clearTimeout(timeoutId);
          throw err;
        }
      } catch (error) {
        console.warn('Failed to load subscription:', error?.message);
        // Silently fail - subscription is optional
        setError(null);
      } finally {
        setLoading(false);
      }
    };

    // Call once on mount
    initSubscription();

    // Refresh subscription every 5 minutes
    const interval = setInterval(initSubscription, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [setSubscriptionData, setLoading, setError]);
};

/**
 * Hook to monitor trial expiration
 */
export const useTrialMonitoring = () => {
  const { trialDaysRemaining, isTrialActive } = useSubscriptionStore();

  useEffect(() => {
    if (isTrialActive() && trialDaysRemaining <= 3) {
      console.warn(`Trial expiring in ${trialDaysRemaining} days`);
      // Could trigger notifications here
    }
  }, [trialDaysRemaining, isTrialActive]);
};

/**
 * Hook to get all user limits status
 */
export const useLimitsStatus = () => {
  const { limits, isApproachingLimit } = useSubscriptionStore();

  return {
    userLimit: {
      limit: limits.users,
      approaching: (current) => isApproachingLimit('users', current),
    },
    branchLimit: {
      limit: limits.branches,
      approaching: (current) => isApproachingLimit('branches', current),
    },
    medicineLimit: {
      limit: limits.medicines,
      approaching: (current) => isApproachingLimit('medicines', current),
    },
    transactionLimit: {
      limit: limits.transactions,
      approaching: (current) => isApproachingLimit('transactions', current),
    },
  };
};

export default useSubscriptionInitialization;
