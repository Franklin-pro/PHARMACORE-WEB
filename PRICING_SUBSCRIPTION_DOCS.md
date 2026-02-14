# Pricing & Subscription System - Complete Documentation

## 📋 Overview

This is a comprehensive multi-tenant pharmacy SaaS pricing and subscription management system built with React, Zustand, and modern UI components. It includes dynamic pricing pages, feature gating, trial management, and subscription status handling.

## 🏗️ Architecture

### Components

```
src/
├── components/
│   └── ui/
│       ├── PricingCard.jsx           # Individual plan cards
│       ├── PlanComparisonTable.jsx    # Feature comparison table
│       ├── TrialBanner.jsx            # Trial status & warnings
│       ├── UpgradeConfirmationModal.jsx # Upgrade/downgrade modals
│       ├── SubscriptionStatusGuard.jsx # Expired subscription overlay
│       └── FeatureGatingUI.jsx        # UI wrappers for feature gating
├── pages/
│   └── PricingPage.jsx               # Main pricing page
└── hooks/
    └── useSubscriptionInit.js        # Subscription initialization hook
```

### Services

```
src/services/
├── plan.service.js              # Plan & subscription API calls
└── subscription-init.service.js  # Subscription initialization
```

### Store (State Management)

```
src/store/
└── subscription.store.js         # Zustand subscription store
```

### Utilities

```
src/utils/
└── featureGating.js             # Feature checking utilities & hooks
```

## 🎯 Key Features

### 1. Dynamic Pricing Page

- Displays plans based on tenant type (Retail or Wholesale)
- Shows trial status with banner
- Plan comparison table
- Upgrade/downgrade confirmation modals
- Loading and error states

### 2. Trial Management

- 30-day free trial banner with countdown
- Warning badges when trial ending soon
- Blocking overlay when trial expired
- Expired subscription prevention of system access

### 3. Feature Gating

- Subscription-based feature flags
- Limit tracking (users, branches, medicines, transactions)
- Approaching limit warnings
- At-limit enforcement

### 4. Subscription State Management

- Centralized Zustand store
- Persistent storage of subscription data
- Feature flag checking
- Limit management

### 5. Responsive Design

- Mobile-first approach
- Desktop and tablet optimization
- Touch-friendly interfaces

## 📱 Usage Guide

### 1. Initialize Subscription on App Load

```jsx
import { useSubscriptionInitialization } from './hooks/useSubscriptionInit';

export const App = () => {
  // Call at app root to load subscription data
  useSubscriptionInitialization();

  return (
    // Your app components
  );
};
```

### 2. Display Pricing Page

```jsx
import PricingPage from "./pages/PricingPage";

// In your router
<Route path="/pricing" element={<PricingPage />} />;
```

### 3. Check Feature Availability

```jsx
import { useFeature, FEATURES } from "./utils/featureGating";

export const MyComponent = () => {
  const hasApprovals = useFeature(FEATURES.APPROVAL_WORKFLOW);

  if (!hasApprovals) {
    return <p>Upgrade to access approvals</p>;
  }

  return <ApprovalWorkflow />;
};
```

### 4. Show Feature Locked UI

```jsx
import {
  FeatureGated,
  LimitWarningBadge,
} from "./components/ui/FeatureGatingUI";
import { useNavigate } from "react-router-dom";

export const ProtectedFeature = () => {
  const navigate = useNavigate();
  const hasFeature = useFeature(FEATURES.ANALYTICS);

  return (
    <FeatureGated
      featureName={FEATURES.ANALYTICS}
      fallback={null}
      onUpgradeClick={() => navigate("/pricing")}
    >
      <AnalyticsContent />
    </FeatureGated>
  );
};
```

### 5. Monitor Limits

```jsx
import { useLimitsStatus } from "./hooks/useSubscriptionInit";
import { LimitWarningBadge } from "./components/ui/FeatureGatingUI";

export const UserList = ({ userCount }) => {
  const { userLimit } = useLimitsStatus();

  return (
    <>
      <LimitWarningBadge
        current={userCount}
        limit={userLimit.limit}
        name="Users"
      />
      {/* User list */}
    </>
  );
};
```

## 🔧 Subscription Store API

### State Properties

```javascript
// Subscription info
currentPlan; // Current plan object
subscriptionStatus; // 'active', 'trial', 'expired'
trialDaysRemaining; // Number of days left
trialEndDate; // End date of trial
subscriptionStartDate;
subscriptionEndDate;

// Feature flags
features; // Object with boolean flags per feature
limits; // Object with limits (users, branches, etc)

// UI states
loading; // Loading state
error; // Error message
```

### Methods

```javascript
const store = useSubscriptionStore();

// Set subscription data
store.setSubscriptionData(data);

// Feature checking
store.hasFeature("feature_name");
store.canUseFeature("feature_name");

// Limit checking
store.isAtLimit("users", currentCount);
store.isApproachingLimit("users", currentCount);
store.getLimitStatus("users");

// Status checking
store.isTrialActive();
store.isExpired();
store.isActive();

// Reset
store.reset();
```

## 🎨 UI Components

### PricingCard

```jsx
<PricingCard
  plan={planObject}
  isCurrentPlan={false}
  isRecommended={true}
  onSelectPlan={handleSelectPlan}
  loading={false}
/>
```

### PlanComparisonTable

```jsx
<PlanComparisonTable
  plans={plans}
  currentPlanId={currentPlan?.id}
  onSelectPlan={handleSelectPlan}
  loading={false}
/>
```

### TrialBanner

```jsx
<TrialBanner
  daysRemaining={7}
  onUpgradeClick={() => navigate("/pricing")}
  isExpired={false}
  compact={false}
/>
```

### UpgradeConfirmationModal

```jsx
<UpgradeConfirmationModal
  isOpen={true}
  onClose={handleClose}
  onConfirm={handleConfirm}
  plan={selectedPlan}
  currentPlan={currentPlan}
  loading={false}
  error={null}
/>
```

### FeatureGatingUI Components

```jsx
// Locked menu item
<LockedMenuItem
  icon={Icon}
  label="Feature Name"
  onUpgradeClick={handleUpgrade}
/>

// Feature availability badge
<FeatureAvailabilityBadge
  available={true}
  plan="Premium"
/>

// Limit warning
<LimitWarningBadge
  current={5}
  limit={10}
  name="Users"
  onUpgradeClick={handleUpgrade}
  threshold={0.8}
/>
```

## 📊 Feature Flags

### Available Features

```javascript
FEATURES.BASIC_SALES;
FEATURES.ADVANCED_SALES;
FEATURES.MULTI_BRANCH;
FEATURES.INVENTORY_MANAGEMENT;
FEATURES.BATCH_TRACKING;
FEATURES.EXPIRY_ALERTS;
FEATURES.INVOICING;
FEATURES.FINANCIAL_REPORTS;
FEATURES.EXPENSE_TRACKING;
FEATURES.ANALYTICS;
FEATURES.USER_MANAGEMENT;
FEATURES.ROLE_BASED_ACCESS;
FEATURES.APPROVAL_WORKFLOW;
FEATURES.SMS_NOTIFICATIONS;
FEATURES.EMAIL_NOTIFICATIONS;
FEATURES.PAYMENT_GATEWAY;
FEATURES.SUPPLIER_INTEGRATION;
FEATURES.API_ACCESS;
FEATURES.CUSTOM_REPORTS;
FEATURES.DATA_EXPORT;
FEATURES.ADVANCED_ANALYTICS;
FEATURES.PRIORITY_SUPPORT;
FEATURES.TRAINING_SUPPORT;
```

## 🔌 API Integration

### Required Backend Endpoints

```
GET /plans
  - Query: tenantType (retail/wholesale)
  - Response: { success, data: [plans] }

GET /plans/{id}
  - Response: { success, data: planObject }

GET /plans/comparison
  - Response: { success, data: comparisonData }

GET /subscriptions/current
  - Response: { success, data: subscriptionData }

POST /subscriptions/upgrade
  - Body: { planId, paymentMethod, promoCode }
  - Response: { success, data: updatedSubscription }

POST /subscriptions/downgrade
  - Body: { planId }
  - Response: { success, data: updatedSubscription }

GET /subscriptions/limits
  - Response: { success, data: { users, branches, ... } }

GET /subscriptions/usage
  - Response: { success, data: usageStats }
```

## 💾 Data Structures

### Plan Object

```javascript
{
  id: 'plan-1',
  name: 'Retail Basic',
  price: 9999,
  currency: 'RWF',
  interval: 'month',
  description: 'Perfect for single pharmacies',
  recommended: false,
  highlights: [
    'Single branch management',
    'Basic sales tracking'
  ],
  features: [
    { name: 'Sales Management', included: true },
    { name: 'Inventory Tracking', included: false }
  ],
  limits: {
    users: 5,
    branches: 1,
    medicines: 500,
    transactions: -1 // -1 means unlimited
  }
}
```

### Subscription Data

```javascript
{
  plan: { /* plan object */ },
  status: 'active', // or 'trial', 'expired'
  trialDaysRemaining: 15,
  trialEndDate: '2026-02-20',
  subscriptionStartDate: '2026-01-21',
  subscriptionEndDate: '2026-02-21',
  features: {
    basic_sales: true,
    analytics: true,
    approval_workflow: false,
    // ...
  },
  limits: {
    users: 10,
    branches: 3,
    medicines: 1000,
    transactions: 10000
  }
}
```

## 🚀 Common Implementation Patterns

### Pattern 1: Conditionally Render Menu Items

```jsx
const NavigationMenu = () => {
  const hasApprovals = useFeature(FEATURES.APPROVAL_WORKFLOW);
  const hasAnalytics = useFeature(FEATURES.ANALYTICS);

  return (
    <ul>
      <li>
        <Link to="/sales">Sales</Link>
      </li>
      {hasApprovals && (
        <li>
          <Link to="/approvals">Approvals</Link>
        </li>
      )}
      {hasAnalytics && (
        <li>
          <Link to="/analytics">Analytics</Link>
        </li>
      )}
    </ul>
  );
};
```

### Pattern 2: Wrap Protected Pages

```jsx
const ProtectedPage = ({ children, feature }) => {
  const navigate = useNavigate();
  const hasFeature = useFeature(feature);

  if (!hasFeature) {
    return (
      <div className="text-center py-12">
        <h2>Feature Not Available</h2>
        <p>Upgrade your plan to access this feature.</p>
        <button onClick={() => navigate("/pricing")}>View Plans</button>
      </div>
    );
  }

  return children;
};

// Usage
<ProtectedPage feature={FEATURES.ANALYTICS}>
  <AnalyticsPage />
</ProtectedPage>;
```

### Pattern 3: Limit Enforcement

```jsx
const AddUserButton = ({ currentUserCount }) => {
  const navigate = useNavigate();
  const store = useSubscriptionStore();
  const isAtLimit = store.isAtLimit("users", currentUserCount);

  if (isAtLimit) {
    return (
      <button
        disabled
        onClick={() => navigate("/pricing")}
        className="btn-disabled"
      >
        User Limit Reached - Upgrade
      </button>
    );
  }

  return <button>Add User</button>;
};
```

### Pattern 4: Multi-Feature Check

```jsx
const AdvancedReporting = () => {
  const { features } = useSubscriptionStore();
  const canUse = features.analytics && features.advanced_analytics;

  if (!canUse) {
    return <FeatureLockedMessage />;
  }

  return <ReportingDashboard />;
};
```

## 🐛 Troubleshooting

### Issue: Features not loading

- Check subscription data is initialized in App.jsx
- Verify API endpoints are correct
- Check user has valid tenant_type

### Issue: Plan comparison table empty

- Ensure plans array is populated before rendering
- Check API response format matches expected structure

### Issue: Trial banner not showing

- Verify subscriptionStatus is 'trial'
- Check trialDaysRemaining > 0

### Issue: Feature flags always false

- Verify subscription store is initialized
- Check API returns features object
- Verify feature name spelling matches FEATURES constant

## 📈 Future Enhancements

- [ ] Annual subscription with discount
- [ ] Promo code validation
- [ ] Payment gateway integration
- [ ] Invoice generation and PDF download
- [ ] Subscription usage analytics
- [ ] Feature usage tracking
- [ ] Custom plan creation (admin)
- [ ] Subscription analytics dashboard
- [ ] Automated upgrade reminders
- [ ] Multi-currency support

## 📞 Support

For integration help or issues, refer to INTEGRATION_GUIDE.md for code examples.

---

**Last Updated:** February 5, 2026
**Version:** 1.0
