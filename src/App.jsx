// src/App.jsx
import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuthStore from './store/auth.store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Toaster } from './components/ui/sonner';
import { useSubscriptionInitialization } from './hooks/useSubscriptionInit';
import { SubscriptionStatusGuard } from './components/ui/SubscriptionStatusGuard';
import { UpgradeModal } from './components/ui/UpgradeModal';
import useSubscriptionStore from './store/subscription.store';
import { getRoutePermissions, hasAnyPermission } from './utils/permissions';

const lazyNamed = (loadPage, exportName) => lazy(() => loadPage().then((page) => ({ default: page[exportName] })));

const Login = lazyNamed(() => import('./pages/Login'), 'Login');
const Register = lazyNamed(() => import('./pages/Register'), 'Register');
const OwnerDashboard = lazyNamed(() => import('./pages/dashboard/owner/OwnerDashboard'), 'OwnerDashboard');
const SalesPage = lazyNamed(() => import('./pages/dashboard/owner/SalesPage'), 'SalesPage');
const InventoryPage = lazyNamed(() => import('./pages/dashboard/owner/InventoryPage'), 'InventoryPage');
const ReportsPage = lazyNamed(() => import('./pages/dashboard/owner/ReportsPage'), 'ReportsPage');
const UsersPage = lazyNamed(() => import('./pages/dashboard/owner/UsersPage'), 'UsersPage');
const SettingsPage = lazyNamed(() => import('./pages/dashboard/owner/SettingsPage'), 'SettingsPage');
const ProfilePage = lazyNamed(() => import('./pages/ProfilePage'), 'ProfilePage');
const BarcodeScannerPage = lazyNamed(() => import('./pages/dashboard/BarcodeScannerPage'), 'BarcodeScannerPage');
const AdminDashboard = lazyNamed(() => import('./pages/dashboard/admin/AdminDashboard'), 'AdminDashboard');
const TenantsPage = lazy(() => import('./pages/dashboard/admin/TenantsPage'));
const SubscriptionsPage = lazy(() => import('./pages/dashboard/admin/SubscriptionsPage'));
const PlansPage = lazy(() => import('./pages/dashboard/admin/PlansPage'));
const AuditLogsPage = lazy(() => import('./pages/dashboard/admin/AuditLogsPage'));
const AccountantDashboard = lazyNamed(() => import('./pages/dashboard/accountant'), 'AccountantDashboard');
const AccountantSalesPage = lazyNamed(() => import('./pages/dashboard/accountant'), 'SalesPage');
const AccountantReportsPage = lazyNamed(() => import('./pages/dashboard/accountant'), 'ReportsPage');
const AnalyticsPage = lazyNamed(() => import('./pages/dashboard/accountant'), 'AnalyticsPage');
const ExpensesPage = lazyNamed(() => import('./pages/dashboard/accountant'), 'ExpensesPage');
const CashierDashboard = lazyNamed(() => import('./pages/dashboard/cashier/CashierDashboard'), 'CashierDashboard');
const NewSalePage = lazyNamed(() => import('./pages/dashboard/cashier/NewSalePage'), 'NewSalePage');
const SalesListPage = lazyNamed(() => import('./pages/dashboard/cashier/SalesListPage'), 'SalesListPage');
const StoreKeeperDashboard = lazyNamed(() => import('./pages/dashboard/storekeeper/StoreKeeperDashboard'), 'StoreKeeperDashboard');
const StoreKeeperInventoryPage = lazyNamed(() => import('./pages/dashboard/storekeeper/StoreKeeperInventoryPage'), 'StoreKeeperInventoryPage');
const ExpiryAlertsPage = lazyNamed(() => import('./pages/dashboard/storekeeper/ExpiryAlertsPage'), 'ExpiryAlertsPage');
const PharmacistDashboard = lazyNamed(() => import('./pages/dashboard/pharmacist'), 'PharmacistDashboard');
const HistoryPage = lazyNamed(() => import('./pages/dashboard/pharmacist'), 'HistoryPage');
const InvoicesPage = lazyNamed(() => import('./pages/dashboard/pharmacist'), 'InvoicesPage');
const ChangePassword = lazyNamed(() => import('./pages/ChangePassword'), 'ChangePassword');
const Invoices = lazy(() => import('./pages/dashboard/owner/Invoices'));
const AccountantInvoices = lazy(() => import('./pages/dashboard/accountant/Invoices'));
const History = lazy(() => import('./pages/dashboard/accountant/History'));
const HistoryCashier = lazy(() => import('./pages/dashboard/cashier/History'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const RetailDashboard = lazy(() => import('./pages/dashboard/retail/RetailDashboard'));
const RetailMedicines = lazy(() => import('./pages/dashboard/retail/RetailMedicines'));
const RetailSales = lazy(() => import('./pages/dashboard/retail/RetailSales'));
const RetailStock = lazy(() => import('./pages/dashboard/retail/RetailStock'));
const RetailExpenses = lazy(() => import('./pages/dashboard/retail/RetailExpenses'));
const RetailReports = lazy(() => import('./pages/dashboard/retail/RetailReports'));
const RetailStockRequestsPage = lazy(() => import('./pages/dashboard/retail/RetailStockRequestsPage'));
const UserPageAdmin = lazy(() => import('./pages/dashboard/admin/Users'));
const CashierInventoryPage = lazy(() => import('./pages/dashboard/cashier/Inventory'));
const PendingRequest = lazy(() => import('./pages/dashboard/storekeeper/PendingRequest'));
const WholesaleStockRequestsPage = lazy(() => import('./pages/dashboard/storekeeper/WholesaleStockRequestsPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const OwnerSubscriptionPage = lazyNamed(() => import('./pages/dashboard/owner/SubscriptionPage'), 'OwnerSubscriptionPage');
const PartialPayments = lazyNamed(() => import('./pages/dashboard/pharmacist/PartialPayments'), 'PartialPayments');
const SupportCenter = lazy(() => import('./pages/dashboard/owner/SupportCenter'));
const AdminSupport = lazy(() => import('./pages/dashboard/admin/AdminSupport'));
const OwnerPendingRequest = lazy(() => import('./pages/dashboard/owner/InternalRequest'));
const AccountantPendingRequest = lazy(() => import('./pages/dashboard/accountant/InternalRequest'));
const PharmacistPendingRequest = lazy(() => import('./pages/dashboard/pharmacist/InternalRequest'));
const Support = lazy(() => import('./pages/Support'));
const Home = lazy(() => import('./pages/Home'));
const Solutions = lazy(() => import('./components/homepage/Solutions'));
const Demo = lazy(() => import('./components/homepage/Demo'));
const About = lazy(() => import('./components/homepage/About'));
const Contacts = lazy(() => import('./components/homepage/Contacts'));
const Features = lazy(() => import('./components/homepage/Features'));
const InsuranceRetail = lazy(() => import('./pages/dashboard/retail/InsuranceRetail'));
const LowStockRetail = lazy(() => import('./pages/dashboard/retail/LowStockRetail'));
const StockManagementPage = lazy(() => import('./pages/dashboard/storekeeper/StockManagementPage'));
const UsersRolesPage = lazyNamed(() => import('./pages/dashboard/owner/UsersRolesPage'), 'UsersRolesPage');

const APP_TITLE = 'PHARMALINKR-SYSTEM';
const ROUTE_TITLES = {
  '/login': 'Login',
  '/register': 'Register',
  // '/pricing': 'Pricing',
  '/change-password': 'Change Password',
  '/forgot-password': 'Forgot Password',
  '/unauthorized': 'Unauthorized',
  '/profile': 'Profile',
  '/notifications': 'Notifications',
  '/barcode-scanner': 'Barcode Scanner',
  '/dashboard/admin': 'Admin Dashboard',
  '/dashboard/admin/tenants': 'Tenants',
  '/dashboard/admin/users': 'Users',
  '/dashboard/admin/subscriptions': 'Subscriptions',
  '/dashboard/admin/plans': 'Plans',
  '/dashboard/admin/audit-logs': 'Audit Logs',
  '/dashboard/admin/support': 'Support',
  '/dashboard/owner': 'Owner Dashboard',
  '/dashboard/owner/sales': 'Sales',
  '/dashboard/owner/inventory': 'Inventory',
  '/dashboard/owner/reports': 'Reports',
  '/dashboard/owner/invoices': 'Invoices',
  '/dashboard/owner/retail-requests': 'Retail Requests',
  '/dashboard/owner/notifications': 'Notifications',
  '/dashboard/owner/expenses': 'Expenses',
  '/dashboard/owner/expiry': 'Expiry Alerts',
  '/dashboard/owner/users': 'Users',
  '/dashboard/owner/subscriptions': 'Subscriptions',
  '/dashboard/owner/support': 'Support',
  '/dashboard/owner/request': 'Pending Request',
  '/dashboard/owner/settings': 'Settings',
  '/dashboard/owner/settings/users-roles': 'Users & Roles',
  '/dashboard/accountant': 'Accountant Dashboard',
  '/dashboard/accountant/sales': 'Sales',
  '/dashboard/accountant/reports': 'Reports',
  '/dashboard/accountant/invoices': 'Invoices',
  '/dashboard/accountant/retail-requests': 'Retail Requests',
  '/dashboard/accountant/request': 'Pending Request',
  '/dashboard/accountant/analytics': 'Analytics',
  '/dashboard/accountant/history': 'History',
  '/dashboard/accountant/expenses': 'Expenses',
  '/dashboard/cashier': 'Cashier Dashboard',
  '/dashboard/cashier/new-sale': 'New Sale',
  '/dashboard/cashier/sales': 'Sales',
  '/dashboard/cashier/history': 'History',
  '/dashboard/cashier/inventory': 'Inventory',
  '/dashboard/storekeeper': 'Storekeeper Dashboard',
  '/dashboard/storekeeper/inventory': 'Inventory',
  '/dashboard/storekeeper/add-stock': 'Stock Management',
  '/dashboard/storekeeper/stock-management': 'Stock Management',
  '/dashboard/owner/stock-management': 'Stock Management',
  '/dashboard/storekeeper/request': 'Pending Request',
  '/dashboard/storekeeper/stock-requests': 'Stock Requests',
  '/dashboard/storekeeper/retail-requests': 'Retail Requests',
  '/dashboard/storekeeper/expiry': 'Expiry Alerts',
  '/dashboard/pharmacist': 'Pharmacist Dashboard',
  '/dashboard/pharmacist/history': 'History',
  '/dashboard/pharmacist/partial': 'Partial Payments',
  '/dashboard/pharmacist/invoices': 'Invoices',
  '/dashboard/pharmacist/retail-requests': 'Retail Requests',
  '/dashboard/pharmacist/request': 'Pending Request',
  '/dashboard/pharmacist/expiry': 'Expiry Alerts',
  '/dashboard/retail': 'Retail Dashboard',
  '/dashboard/retail/medicines': 'Medicines',
  '/dashboard/retail/sales': 'Sales',
  '/dashboard/retail/expiring': 'Expiring Stock',
  '/dashboard/retail/stock-requests': 'Stock Requests',
  '/dashboard/retail/expenses': 'Expenses',
  '/dashboard/retail/reports': 'Reports',
};

const RouteTitleManager = () => {
  const location = useLocation();

  useEffect(() => {
    const pageTitle = ROUTE_TITLES[location.pathname] || APP_TITLE;
    document.title = pageTitle === APP_TITLE ? APP_TITLE : `${pageTitle} | ${APP_TITLE}`;
  }, [location.pathname]);

  return null;
};


// Loading component
const LoadingSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <div className="spinner-border animate-spin inline-block w-8 h-8 border-4 rounded-full border-primary border-t-transparent"></div>
      <p className="mt-2 text-gray-600">Loading...</p>
    </div>
  </div>
);

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user, initializeAuth } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      await initializeAuth();
      setIsChecking(false);
    };
    checkAuth();
  }, [initializeAuth]);

  if (isChecking) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  // Check if user needs to change password
  if (user?.must_change_password) {
    return <Navigate to="/change-password" replace />;
  }

  if (requiredRole && user?.role?.toUpperCase() !== requiredRole.toUpperCase()) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children || <Outlet />;
};

const PermissionRoute = ({ children, permissions }) => {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();
  const requiredPermissions = permissions || getRoutePermissions(location.pathname);

  if (requiredPermissions && !hasAnyPermission(user, requiredPermissions)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children || <Outlet />;
};

// Unauthorized page
const Unauthorized = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-red-600">Unauthorized Access</CardTitle>
        <CardDescription>You don't have permission to access this page.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={() => window.history.back()} className="w-full">
          Go Back
        </Button>
      </CardContent>
    </Card>
  </div>
);

function App() {
  const { initializeAuth, user, role, tenantId } = useAuthStore();
  const upgradePrompt = useSubscriptionStore((state) => state.upgradePrompt);
  const closeUpgradePrompt = useSubscriptionStore((state) => state.closeUpgradePrompt);

  const getDashboardPath = () => {
    const resolvedRole = (role || user?.role || '').toUpperCase();
    const businessType = (user?.business_type || user?.pharmacyType || user?.pharmacy_type || '').toString().toUpperCase();
    const department = (user?.department || user?.department_type || user?.departmentType || '').toString().toUpperCase();
    const queryParams = tenantId ? `?tenant=${tenantId}` : '';

    switch (resolvedRole) {
      case 'SUPER_ADMIN':
        return '/dashboard/admin';
      case 'OWNER':
        return `/dashboard/owner${queryParams}`;
      case 'ACCOUNTANT':
        return `/dashboard/accountant${queryParams}`;
      case 'CASHIER':
        return `/dashboard/cashier${queryParams}`;
      case 'STORE_KEEPER':
        return `/dashboard/storekeeper${queryParams}`;
      case 'PHARMACIST':
        return department === 'RETAIL' && (businessType === 'RETAIL' || businessType === 'WHOLESALE')
          ? `/dashboard/retail${queryParams}`
          : `/dashboard/pharmacist${queryParams}`;
      default:
        return '/dashboard/owner';
    }
  };

  const handleUpgradeModalClose = () => {
    closeUpgradePrompt();
    window.location.href = getDashboardPath();
  };

  useEffect(() => {
    // Initialize auth when app starts
    initializeAuth();
  }, [initializeAuth]);

  // Initialize subscription data on app load
  useSubscriptionInitialization();

  return (
    <Router>
      <RouteTitleManager />
      <Toaster />
      {/* Display overlay if subscription expired */}
      <SubscriptionStatusGuard />
      <UpgradeModal
        isOpen={upgradePrompt?.isOpen}
        onClose={handleUpgradeModalClose}
        tenantName={upgradePrompt?.tenantName}
        tenantId={upgradePrompt?.tenantId}
        title={upgradePrompt?.title}
        description={upgradePrompt?.description}
        ctaText="Upgrade Plan"
        closeText="Go to Dashboard"
      />
      <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        {/* Public routes */}

        <Route path="/" element={<Home />} />
        <Route path="/solutions" element={<Solutions />} />
        <Route path="/demo" element={<Demo/>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        {/* <Route path="/pricing" element={<PricingPage />} /> */}
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/forgot-password" element={<ForgotPassword/>} />
        <Route path="/support" element={<Support />} />
          <Route path="/abouts" element={<About />} />
           <Route path="/contacts" element={<Contacts />} />
           <Route path="/features" element={<Features />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        
        {/* Profile route - accessible to all authenticated users */}
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        
        {/* Notifications route - accessible to all authenticated users except SUPER_ADMIN */}
        <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />

        <Route path="/barcode-scanner" element={<ProtectedRoute><BarcodeScannerPage /></ProtectedRoute>} />
        
        <Route path="/dashboard/admin" element={<ProtectedRoute requiredRole="SUPER_ADMIN" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="tenants" element={<TenantsPage />} />
          <Route path="users" element={<UserPageAdmin />} />
          <Route path="subscriptions" element={<SubscriptionsPage />} />
          <Route path="plans" element={<PlansPage />} />
          <Route path="audit-logs" element={<AuditLogsPage />} />
          <Route path="support" element={<AdminSupport />} />
        </Route>
        
        <Route path="/dashboard/owner" element={<ProtectedRoute requiredRole="OWNER"><PermissionRoute /></ProtectedRoute>}>
          <Route index element={<OwnerDashboard />} />
          <Route path="sales" element={<SalesPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route
            path="stock-management"
            element={(
              <PermissionRoute permissions={['inventory.receive', 'inventory.adjust', 'inventory.transfer', 'inventory.view_movements']}>
                <StockManagementPage />
              </PermissionRoute>
            )}
          />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="retail-requests" element={<WholesaleStockRequestsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="expenses" element={<ExpensesPage />} />
          <Route path="expiry" element={<ExpiryAlertsPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="subscriptions" element={<OwnerSubscriptionPage />} />
          <Route path="support" element={<SupportCenter />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route
            path="settings/users-roles"
            element={(
              <PermissionRoute permissions={['users.view', 'roles.view', 'permissions.view']}>
                <UsersRolesPage />
              </PermissionRoute>
            )}
          />
          <Route path="request" element={<OwnerPendingRequest />} />
        </Route>
        
        <Route path="/dashboard/accountant" element={<ProtectedRoute requiredRole="ACCOUNTANT"><PermissionRoute /></ProtectedRoute>}>
          <Route index element={<AccountantDashboard />} />
          <Route path="sales" element={<AccountantSalesPage />} />
          <Route path="reports" element={<AccountantReportsPage />} />
          <Route path="invoices" element={<AccountantInvoices />} />
          <Route path="retail-requests" element={<WholesaleStockRequestsPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="history" element={<History />} />
          <Route path="expenses" element={<ExpensesPage />} />
          <Route path="request" element={<AccountantPendingRequest />} />
          <Route path="accountant-request" element={<Navigate to="/dashboard/accountant/request" replace />} />
        </Route>
        
        <Route path="/dashboard/cashier" element={<ProtectedRoute requiredRole="CASHIER"><PermissionRoute /></ProtectedRoute>}>
          <Route index element={<CashierDashboard />} />
          <Route path="new-sale" element={<NewSalePage />} />
          <Route path="sales" element={<SalesListPage />} />
          <Route path="history" element={<HistoryCashier />} />
          <Route path="inventory" element={<CashierInventoryPage />} />
        </Route>
        
        <Route path="/dashboard/storekeeper" element={<ProtectedRoute requiredRole="STORE_KEEPER"><PermissionRoute /></ProtectedRoute>}>
          <Route
            index
            element={(
              <PermissionRoute permissions={['inventory.view', 'reports.expiry', 'orders.view', 'sales.view']}>
                <StoreKeeperDashboard />
              </PermissionRoute>
            )}
          />
          <Route
            path="inventory"
            element={(
              <PermissionRoute permissions={['inventory.view', 'medicine.add', 'medicine.import']}>
                <StoreKeeperInventoryPage />
              </PermissionRoute>
            )}
          />
          <Route
            path="stock-management"
            element={(
              <PermissionRoute permissions={['inventory.receive', 'inventory.adjust', 'inventory.transfer', 'inventory.view_movements']}>
                <StockManagementPage />
              </PermissionRoute>
            )}
          />
          <Route path="add-stock" element={<Navigate to="/dashboard/storekeeper/stock-management" replace />} />
          <Route
            path="request"
            element={(
              <PermissionRoute permissions={['sales.view']}>
                <PendingRequest />
              </PermissionRoute>
            )}
          />
          <Route
            path="stock-requests"
            element={(
              <PermissionRoute permissions={['orders.view']}>
                <WholesaleStockRequestsPage />
              </PermissionRoute>
            )}
          />
          <Route
            path="retail-requests"
            element={(
              <PermissionRoute permissions={['orders.view']}>
                <WholesaleStockRequestsPage />
              </PermissionRoute>
            )}
          />
          <Route
            path="expiry"
            element={(
              <PermissionRoute permissions={['reports.expiry']}>
                <ExpiryAlertsPage />
              </PermissionRoute>
            )}
          />
        </Route>
        
        <Route path="/dashboard/pharmacist" element={<ProtectedRoute requiredRole="PHARMACIST"><PermissionRoute /></ProtectedRoute>}>
          <Route index element={<PharmacistDashboard />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="partial" element={<PartialPayments />} />
          <Route path="invoices" element={<InvoicesPage />} />
          <Route path="retail-requests" element={<WholesaleStockRequestsPage />} />
          <Route path="expiry" element={<ExpiryAlertsPage />} />
          <Route path="request" element={<PharmacistPendingRequest />} />
          <Route path="approvals" element={<Navigate to="/dashboard/pharmacist" replace />} />
        </Route>

        <Route path="/dashboard/retail" element={<ProtectedRoute requiredRole="PHARMACIST"><PermissionRoute /></ProtectedRoute>}>
          <Route index element={<RetailDashboard />} />
          <Route path="medicines" element={<RetailMedicines />} />
          <Route path="sales" element={<RetailSales />} />
          <Route path="expiring" element={<RetailStock />} />
          <Route path="low-stock" element={<LowStockRetail />} />
          <Route path="stock-requests" element={<RetailStockRequestsPage />} />
          <Route path="expenses" element={<RetailExpenses />} />
          <Route path="reports" element={<RetailReports />} />
          <Route path="insurance" element={<InsuranceRetail />} />
        </Route>
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* 404 route */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
