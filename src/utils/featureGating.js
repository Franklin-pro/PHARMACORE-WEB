import useSubscriptionStore from '../store/subscription.store';

/**
 * Feature flags for different plans
 * Updated based on backend plan configurations
 */
export const FEATURES = {
  // Core features
  BASIC_SALES: 'basic_sales',
  ADVANCED_SALES: 'advanced_sales',
  MULTI_BRANCH: 'multi_branch',
  
  // Inventory
  INVENTORY_MANAGEMENT: 'inventory_management',
  BATCH_TRACKING: 'batch_tracking',
  EXPIRY_ALERTS: 'expiry_alerts',
  
  // Financial
  INVOICING: 'invoicing',
  FINANCIAL_REPORTS: 'financial_reports',
  EXPENSE_TRACKING: 'expense_tracking',
  ANALYTICS: 'analytics',
  
  // Users & Permissions
  USER_MANAGEMENT: 'user_management',
  ROLE_BASED_ACCESS: 'role_based_access',
  APPROVAL_WORKFLOW: 'approval_workflow',
  
  // Integrations
  SMS_NOTIFICATIONS: 'sms_notifications',
  EMAIL_NOTIFICATIONS: 'email_notifications',
  PAYMENT_GATEWAY: 'payment_gateway',
  SUPPLIER_INTEGRATION: 'supplier_integration',
  
  // Advanced
  API_ACCESS: 'api_access',
  CUSTOM_REPORTS: 'custom_reports',
  DATA_EXPORT: 'data_export',
  ADVANCED_ANALYTICS: 'advanced_analytics',
  
  // Support
  PRIORITY_SUPPORT: 'priority_support',
  TRAINING_SUPPORT: 'training_support',
};

/**
 * Hook to check if feature is available
 */
export const useFeature = (featureName) => {
  const { canUseFeature } = useSubscriptionStore();
  return canUseFeature(featureName);
};

/**
 * Hook to check if limit is reached
 */
export const useLimit = (limitName) => {
  const store = useSubscriptionStore();
  return {
    limit: store.limits[limitName] || 0,
    isAtLimit: (current) => store.isAtLimit(limitName, current),
    isApproachingLimit: (current) => store.isApproachingLimit(limitName, current),
  };
};

/**
 * Check if subscription is active
 */
export const useSubscriptionStatus = () => {
  const store = useSubscriptionStore();
  return {
    isActive: store.isActive(),
    isExpired: store.isExpired(),
    isTrialActive: store.isTrialActive(),
    status: store.subscriptionStatus,
    currentPlan: store.currentPlan,
    trialDaysRemaining: store.trialDaysRemaining,
  };
};

/**
 * Higher Order Component to protect features
 */
export const withFeatureGate = (FeatureComponent, featureName, FallbackComponent = null) => {
  return (props) => {
    const hasFeature = useFeature(featureName);
    
    if (!hasFeature) {
      if (FallbackComponent) {
        return <FallbackComponent {...props} />;
      }
      return null;
    }
    
    return <FeatureComponent {...props} />;
  };
};

/**
 * Utility to render component based on feature
 */
export const renderIfFeature = (featureName, children, fallback = null) => {
  const hasFeature = useFeature(featureName);
  return hasFeature ? children : fallback;
};

/**
 * Get all available features
 */
export const getAvailableFeatures = () => {
  const { features } = useSubscriptionStore();
  return Object.keys(features).filter(key => features[key] === true);
};

/**
 * Check multiple features (AND logic)
 */
export const useAllFeatures = (featureNames) => {
  const { features } = useSubscriptionStore();
  return featureNames.every(name => features[name] === true);
};

/**
 * Check multiple features (OR logic)
 */
export const useAnyFeature = (featureNames) => {
  const { features } = useSubscriptionStore();
  return featureNames.some(name => features[name] === true);
};

/**
 * Feature information helper
 */
export const getFeatureInfo = (featureName) => {
  const featureMap = {
    [FEATURES.BASIC_SALES]: {
      name: 'Basic Sales',
      description: 'Record and manage basic sales transactions',
      icon: '📊',
    },
    [FEATURES.ADVANCED_SALES]: {
      name: 'Advanced Sales',
      description: 'Advanced sales features including multi-payment methods',
      icon: '💰',
    },
    [FEATURES.MULTI_BRANCH]: {
      name: 'Multi-Branch Management',
      description: 'Manage multiple pharmacy branches',
      icon: '🏢',
    },
    [FEATURES.INVENTORY_MANAGEMENT]: {
      name: 'Inventory Management',
      description: 'Full inventory control and tracking',
      icon: '📦',
    },
    [FEATURES.BATCH_TRACKING]: {
      name: 'Batch Tracking',
      description: 'Track medicines by batch numbers',
      icon: '🏷️',
    },
    [FEATURES.EXPIRY_ALERTS]: {
      name: 'Expiry Alerts',
      description: 'Automatic alerts for expiring medicines',
      icon: '⚠️',
    },
    [FEATURES.INVOICING]: {
      name: 'Invoicing',
      description: 'Generate and manage invoices',
      icon: '📄',
    },
    [FEATURES.FINANCIAL_REPORTS]: {
      name: 'Financial Reports',
      description: 'Generate financial reports and statements',
      icon: '📈',
    },
    [FEATURES.EXPENSE_TRACKING]: {
      name: 'Expense Tracking',
      description: 'Track and manage expenses',
      icon: '💸',
    },
    [FEATURES.ANALYTICS]: {
      name: 'Analytics Dashboard',
      description: 'View analytics and insights',
      icon: '📊',
    },
    [FEATURES.USER_MANAGEMENT]: {
      name: 'User Management',
      description: 'Manage user accounts and access',
      icon: '👥',
    },
    [FEATURES.ROLE_BASED_ACCESS]: {
      name: 'Role-Based Access Control',
      description: 'Define roles and permissions',
      icon: '🔐',
    },
    [FEATURES.APPROVAL_WORKFLOW]: {
      name: 'Approval Workflows',
      description: 'Set up approval processes',
      icon: '✅',
    },
    [FEATURES.SMS_NOTIFICATIONS]: {
      name: 'SMS Notifications',
      description: 'Send SMS to customers and staff',
      icon: '📱',
    },
    [FEATURES.EMAIL_NOTIFICATIONS]: {
      name: 'Email Notifications',
      description: 'Send email notifications',
      icon: '📧',
    },
    [FEATURES.PAYMENT_GATEWAY]: {
      name: 'Payment Gateway Integration',
      description: 'Accept online payments',
      icon: '💳',
    },
    [FEATURES.PRIORITY_SUPPORT]: {
      name: 'Priority Support',
      description: '24/7 priority customer support',
      icon: '🎯',
    },
  };

  return featureMap[featureName] || {
    name: featureName,
    description: 'Feature',
    icon: '✨',
  };
};

/**
 * Utility to get disabled message
 */
export const getFeatureDisabledMessage = (featureName) => {
  const info = getFeatureInfo(featureName);
  return `${info.name} is not available in your current plan. Upgrade to access this feature.`;
};

/**
 * Utility to check if user limit is reached
 */
export const checkUserLimit = (currentUsers) => {
  const { isAtLimit, limits } = useSubscriptionStore();
  return {
    isAtLimit: isAtLimit('users', currentUsers),
    limit: limits.users,
    remaining: Math.max(0, limits.users - currentUsers),
  };
};

/**
 * Utility to check if branch limit is reached
 */
export const checkBranchLimit = (currentBranches) => {
  const { isAtLimit, limits } = useSubscriptionStore();
  return {
    isAtLimit: isAtLimit('branches', currentBranches),
    limit: limits.branches,
    remaining: Math.max(0, limits.branches - currentBranches),
  };
};

/**
 * Get limit status
 */
export const getLimitStatus = (limitName) => {
  const store = useSubscriptionStore();
  return store.getLimitStatus(limitName);
};

/**
 * Format limit message
 */
export const formatLimitMessage = (limitName, current, limit) => {
  if (!limit || limit === 0) return `Unlimited ${limitName}`;
  
  const percentage = Math.round((current / limit) * 100);
  return `${current} of ${limit} ${limitName} (${percentage}%)`;
};

/**
 * Get upgrade suggestion
 */
export const getUpgradeSuggestion = (limitName) => {
  const suggestions = {
    users: 'Upgrade to add more users to your account.',
    branches: 'Upgrade to manage additional branches.',
    medicines: 'Upgrade to add more medicines to your inventory.',
    transactions: 'Upgrade to process more transactions.',
  };

  return suggestions[limitName] || 'Upgrade to unlock this feature.';
};
