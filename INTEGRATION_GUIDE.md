/\*\*

- EXAMPLE INTEGRATION GUIDE
-
- Add these to your App.jsx or main router file
  \*/

// 1. IMPORT STATEMENTS TO ADD
import { useSubscriptionInitialization } from './hooks/useSubscriptionInit';
import { SubscriptionStatusGuard } from './components/ui/SubscriptionStatusGuard';
import PricingPage from './pages/PricingPage';

// 2. UPDATE YOUR APP COMPONENT
/\*
export const App = () => {
// Initialize subscription data on app load
useSubscriptionInitialization();

return (
<div>
{/_ Render overlay if subscription expired _/}
<SubscriptionStatusGuard />

      {/* Your routes */}
      <BrowserRouter>
        <Routes>
          {/* ... existing routes ... */}

          {/* Add pricing page route */}
          <Route path="/pricing" element={<PricingPage />} />

          {/* Protected dashboard routes */}
          <Route
            path="/dashboard/*"
            element={
              <SubscriptionProtectedRoute>
                {/* Your dashboard components */}
              </SubscriptionProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </div>

);
};
\*/

// 3. EXAMPLE: Add feature gating to sidebar
/\*
import { useFeature } from './utils/featureGating';
import { LockedMenuItem } from './components/ui/FeatureGatingUI';

export const SidebarNavigation = () => {
const hasApprovalWorkflow = useFeature(FEATURES.APPROVAL_WORKFLOW);
const hasAnalytics = useFeature(FEATURES.ANALYTICS);

return (
<nav>
<Link to="/dashboard/sales">Sales</Link>
<Link to="/dashboard/inventory">Inventory</Link>

      {hasApprovalWorkflow ? (
        <Link to="/dashboard/approvals">Approvals</Link>
      ) : (
        <LockedMenuItem
          icon={CheckCircle}
          label="Approvals"
        />
      )}

      {hasAnalytics ? (
        <Link to="/dashboard/analytics">Analytics</Link>
      ) : (
        <LockedMenuItem
          icon={BarChart}
          label="Analytics"
        />
      )}
    </nav>

);
};
\*/

// 4. EXAMPLE: Protect a full page with feature gating
/\*
import { useFeature, FEATURES } from './utils/featureGating';
import { ConditionalFeature } from './components/ui/FeatureGatingUI';

export const AnalyticsPage = () => {
const hasAnalytics = useFeature(FEATURES.ANALYTICS);
const navigate = useNavigate();

if (!hasAnalytics) {
return (
<ConditionalFeature
feature={FEATURES.ANALYTICS}
available={false}
lockedMessage="Analytics dashboard is not available in your plan"
onUpgradeClick={() => navigate('/pricing')}
/>
);
}

return (
<div>
{/_ Analytics content _/}
</div>
);
};
\*/

// 5. EXAMPLE: Show limit warnings
/\*
import { useLimitsStatus } from './hooks/useSubscriptionInit';
import { LimitWarningBadge } from './components/ui/FeatureGatingUI';

export const UserManagementPage = () => {
const { userLimit } = useLimitsStatus();
const [currentUsers, setCurrentUsers] = useState(5);
const navigate = useNavigate();

return (
<div>
<LimitWarningBadge
current={currentUsers}
limit={userLimit.limit}
name="Users"
onUpgradeClick={() => navigate('/pricing')}
/>

      {/* User management content */}
    </div>

);
};
\*/

// 6. EXAMPLE: Add trial banner to dashboard
/\*
import { useSubscriptionStatus } from './utils/featureGating';
import { TrialBanner } from './components/ui/TrialBanner';

export const Dashboard = () => {
const { isTrialActive, trialDaysRemaining } = useSubscriptionStatus();
const navigate = useNavigate();

return (
<div>
{isTrialActive && (
<TrialBanner
daysRemaining={trialDaysRemaining}
onUpgradeClick={() => navigate('/pricing')}
/>
)}

      {/* Dashboard content */}
    </div>

);
};
\*/

// 7. EXAMPLE: Menu item disabling in existing sidebar
/\*
import { useFeature, FEATURES } from './utils/featureGating';

export const RetailSidebarExample = () => {
const hasApprovalWorkflow = useFeature(FEATURES.APPROVAL_WORKFLOW);
const hasSMS = useFeature(FEATURES.SMS_NOTIFICATIONS);

return (
<nav>
{/_ Approval Workflow Menu _/}
{hasApprovalWorkflow ? (
<Link to="/dashboard/approvals" className="nav-item">
Approvals
</Link>
) : (
<div className="nav-item opacity-50 cursor-not-allowed" title="Feature not available">
<span>Approvals</span>
<Badge className="ml-auto">Upgrade</Badge>
</div>
)}

      {/* SMS Configuration */}
      {hasSMS ? (
        <Link to="/settings/sms" className="nav-item">
          SMS Configuration
        </Link>
      ) : (
        <div className="nav-item opacity-50 cursor-not-allowed">
          <span>SMS Configuration</span>
          <Badge className="ml-auto">Pro</Badge>
        </div>
      )}
    </nav>

);
};
\*/

export const INTEGRATION_EXAMPLES = {
description: 'See commented examples above for integration patterns'
};
