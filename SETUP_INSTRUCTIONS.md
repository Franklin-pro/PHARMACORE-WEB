# Pricing & Subscription System - Setup Instructions

## 🚀 Quick Start

### 1. Install Dependencies (if not already installed)

```bash
npm install zustand
```

Zustand is used for state management. If you're using a different state management library, you can adapt the store pattern accordingly.

### 2. Update Your App.jsx

Add subscription initialization to your main App component:

```jsx
import { useSubscriptionInitialization } from "./hooks/useSubscriptionInit";
import { SubscriptionStatusGuard } from "./components/ui/SubscriptionStatusGuard";

export const App = () => {
  // Initialize subscription data on app load
  useSubscriptionInitialization();

  return (
    <>
      {/* Display overlay if subscription expired */}
      <SubscriptionStatusGuard />

      {/* Your existing routes and components */}
      <BrowserRouter>
        <Routes>{/* ... */}</Routes>
      </BrowserRouter>
    </>
  );
};
```

### 3. Add Pricing Route

```jsx
import PricingPage from "./pages/PricingPage";

// In your router configuration
<Route path="/pricing" element={<PricingPage />} />;
```

### 4. Update Existing Components with Feature Gating

#### Example: Sidebar Navigation

Replace imports in your existing `RetailSidebar.jsx`:

```jsx
import { useFeature, FEATURES } from "../../utils/featureGating";
import { LockedMenuItem } from "../ui/FeatureGatingUI";
```

Then update the navigation rendering:

```jsx
const renderNavItem = (item) => {
  const Icon = item.icon;
  const isActive = location.pathname === item.path;

  // If no feature required, render normally
  if (!item.feature) {
    return <Link to={item.path}>{item.name}</Link>;
  }

  // Check if feature is available
  const hasFeature = useFeature(item.feature);

  if (!hasFeature) {
    return (
      <LockedMenuItem
        icon={Icon}
        label={item.name}
        onUpgradeClick={() => navigate("/pricing")}
      />
    );
  }

  return <Link to={item.path}>{item.name}</Link>;
};
```

#### Example: Protect Full Pages

```jsx
import { useFeature, FEATURES } from "./utils/featureGating";
import { ConditionalFeature } from "./components/ui/FeatureGatingUI";

export const AnalyticsPage = () => {
  const navigate = useNavigate();
  const hasAnalytics = useFeature(FEATURES.ANALYTICS);

  return (
    <ConditionalFeature
      feature={FEATURES.ANALYTICS}
      available={hasAnalytics}
      lockedMessage="Analytics is not available in your plan"
      onUpgradeClick={() => navigate("/pricing")}
    >
      <AnalyticsContent />
    </ConditionalFeature>
  );
};
```

## 📝 Backend Implementation Guide

### Required API Endpoints

Your backend needs to implement these endpoints:

#### 1. Get Plans for Tenant Type

```
GET /api/plans?tenantType=retail
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "plan-retail-basic",
      "name": "Retail Basic",
      "price": 9999,
      "currency": "RWF",
      "interval": "month",
      "description": "Perfect for single pharmacies",
      "recommended": false,
      "highlights": ["Single branch management", "Basic sales tracking"],
      "features": [
        {
          "name": "Sales Management",
          "included": true
        },
        {
          "name": "Analytics Dashboard",
          "included": false
        }
      ],
      "limits": {
        "users": 5,
        "branches": 1,
        "medicines": 500,
        "transactions": -1
      }
    }
  ]
}
```

#### 2. Get Current Subscription

```
GET /api/subscriptions/current
```

**Response:**

```json
{
  "success": true,
  "data": {
    "plan": {
      "id": "plan-retail-basic",
      "name": "Retail Basic"
    },
    "status": "trial",
    "trialDaysRemaining": 15,
    "trialEndDate": "2026-02-20",
    "subscriptionStartDate": "2026-01-21",
    "subscriptionEndDate": "2026-02-21",
    "features": {
      "basic_sales": true,
      "inventory_management": true,
      "analytics": false,
      "approval_workflow": false
    },
    "limits": {
      "users": 5,
      "branches": 1,
      "medicines": 500,
      "transactions": -1
    }
  }
}
```

#### 3. Upgrade Subscription

```
POST /api/subscriptions/upgrade
```

**Request Body:**

```json
{
  "planId": "plan-retail-standard",
  "paymentMethod": "card",
  "promoCode": "SAVE20"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "plan": {
      /* updated plan */
    },
    "status": "active",
    "features": {
      /* updated features */
    },
    "limits": {
      /* updated limits */
    }
  }
}
```

#### 4. Downgrade Subscription

```
POST /api/subscriptions/downgrade
```

**Request Body:**

```json
{
  "planId": "plan-retail-basic"
}
```

#### 5. Get Feature Limits

```
GET /api/subscriptions/limits
```

**Response:**

```json
{
  "success": true,
  "data": {
    "users": 5,
    "branches": 1,
    "medicines": 500,
    "transactions": -1
  }
}
```

#### 6. Get Plan Comparison

```
GET /api/plans/comparison
```

**Response:**

```json
{
  "success": true,
  "data": {
    "plans": [
      /* all plans */
    ]
  }
}
```

## 🎯 Feature Flags to Configure

Define in your backend which features are available for each plan:

### Retail Plans

- **Retail Basic**
  - ✓ Basic Sales
  - ✓ Inventory Management
  - ✓ Expiry Alerts
  - ✗ Analytics
  - ✗ Approval Workflow
  - ✗ Multi-branch

- **Retail Standard**
  - ✓ Basic Sales
  - ✓ Advanced Sales
  - ✓ Inventory Management
  - ✓ Expiry Alerts
  - ✓ Financial Reports
  - ✓ Analytics
  - ✗ Approval Workflow
  - ✗ Multi-branch

- **Retail Premium**
  - ✓ All features included
  - Up to 10 users
  - Multi-branch support

### Wholesale Plans

- **Wholesale Standard**
  - Similar to Retail Standard
  - Higher limits

- **Wholesale Enterprise**
  - All features
  - Unlimited users/branches
  - Priority support

## 🔄 Integration Checklist

- [ ] Create Zustand store for subscription
- [ ] Add plan service API calls
- [ ] Implement all required backend endpoints
- [ ] Add subscription initialization to App.jsx
- [ ] Add pricing route to router
- [ ] Replace/update sidebar with feature gating
- [ ] Add feature checks to protected pages
- [ ] Update menu items to show locked features
- [ ] Test trial banner display
- [ ] Test subscription expired overlay
- [ ] Test upgrade flow
- [ ] Test downgrade flow
- [ ] Test feature hiding based on plan
- [ ] Configure feature flags for each plan

## 🧪 Testing

### Test Trial Status

1. Create account with trial status
2. Verify banner shows remaining days
3. Verify timer counts down
4. Test upgrade from trial

### Test Feature Gating

1. Login with basic plan
2. Verify locked features show as disabled
3. Verify upgrade button navigates to pricing
4. Upgrade to premium
5. Verify features now accessible

### Test Limits

1. Create users/branches up to limit
2. Verify warning shows at 80%
3. Verify can't create after limit reached
4. Verify upgrade allows more

## 📱 Mobile Responsiveness

The pricing page includes:

- Mobile-first design
- Responsive pricing cards
- Tab-based comparison on mobile
- Touch-friendly buttons
- Proper spacing and padding

Test on:

- Mobile (< 640px)
- Tablet (640px - 1024px)
- Desktop (> 1024px)

## 🎨 Customization

### Update Plan Features

Edit plan features in feature comparison:

```javascript
// In PlanComparisonTable
const allFeatures = [
  "Sales Management",
  "Inventory Tracking",
  "Analytics",
  // Add more features
];
```

### Update Feature Information

Edit in `featureGating.js`:

```javascript
export const getFeatureInfo = (featureName) => {
  const featureMap = {
    [FEATURES.MY_FEATURE]: {
      name: "My Feature Name",
      description: "Feature description",
      icon: "✨",
    },
  };
};
```

### Update Colors/Styling

All components use Tailwind CSS. Update in component files:

```jsx
// Example: Change primary color in trial banner
<Alert className="border-blue-300 bg-blue-50">{/* ... */}</Alert>
```

## 🚨 Error Handling

The system includes error states for:

- API failures
- Missing subscription data
- Invalid plan selection
- Payment processing errors

All errors are displayed in user-friendly UI with recovery options.

## 📊 Monitoring

Monitor these metrics:

- Trial-to-paid conversion rate
- Plan upgrade/downgrade frequency
- Feature usage by plan
- Subscription cancellations

## 🔐 Security Considerations

1. Always verify subscription status server-side
2. Don't trust feature flags from client only
3. Validate all API requests with tenant ID
4. Log all subscription changes
5. Implement audit trails for financial transactions

## 📞 Support & Troubleshooting

### Common Issues

**Q: Features not loading on page refresh**
A: Ensure `useSubscriptionInitialization` is in App.jsx and subscription API is working

**Q: Pricing page shows no plans**
A: Check tenant_type is set correctly and backend returns valid plan data

**Q: Overlay blocks all access**
A: Verify subscription status is not incorrectly set to 'expired'

**Q: Feature gates not working**
A: Confirm subscription data includes features object with correct boolean values

---

**Version:** 1.0
**Last Updated:** February 5, 2026
