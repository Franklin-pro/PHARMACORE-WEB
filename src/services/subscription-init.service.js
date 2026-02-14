import useSubscriptionStore from '../store/subscription.store';
import { subscriptionService } from '../services/plan.service';

/**
 * Initialize subscription data when app loads
 */
export const initializeSubscription = async () => {
  try {
    const store = useSubscriptionStore.getState();
    store.setLoading(true);

    const response = await subscriptionService.getSubscription();

    if (response.success) {
      store.setSubscriptionData(response.data);
    }
  } catch (error) {
    console.warn('Failed to load subscription data:', error);
    // Silently fail - subscription is optional
  } finally {
    const store = useSubscriptionStore.getState();
    store.setLoading(false);
  }
};

/**
 * Check and refresh subscription status periodically
 */
export const setupSubscriptionRefresh = (intervalMinutes = 5) => {
  // Initial load
  initializeSubscription();

  // Refresh every N minutes
  const interval = setInterval(() => {
    initializeSubscription();
  }, intervalMinutes * 60 * 1000);

  return () => clearInterval(interval);
};

/**
 * Load usage statistics
 */
export const loadUsageStats = async () => {
  try {
    const response = await subscriptionService.getUsageStats();
    if (response.success) {
      return response.data;
    }
  } catch (error) {
    console.warn('Failed to load usage stats:', error);
    return null;
  }
};

/**
 * Check if feature is available and log usage
 */
export const checkFeatureUsage = async (featureName) => {
  try {
    const response = await subscriptionService.hasFeature(featureName);
    return response.success && response.data.available;
  } catch (error) {
    console.warn(`Failed to check feature ${featureName}:`, error);
    return false;
  }
};
