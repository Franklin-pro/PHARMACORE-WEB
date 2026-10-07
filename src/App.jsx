// src/App.jsx
import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuthStore from './store/auth.store';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';

import { OwnerDashboard } from './pages/dashboard/owner/OwnerDashboard';
import { SalesPage } from './pages/dashboard/owner/SalesPage';
import { InventoryPage } from './pages/dashboard/owner/InventoryPage';
import { ReportsPage } from './pages/dashboard/owner/ReportsPage';
import { UsersPage } from './pages/dashboard/owner/UsersPage';

import { SettingsPage } from './pages/dashboard/owner/SettingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboard } from './pages/dashboard/admin/AdminDashboard';
import TenantsPage from './pages/dashboard/admin/TenantsPage';
import SubscriptionsPage from './pages/dashboard/admin/SubscriptionsPage';
import PlansPage from './pages/dashboard/admin/PlansPage';
import AuditLogsPage from './pages/dashboard/admin/AuditLogsPage';
import { AccountantDashboard, SalesPage as AccountantSalesPage, ReportsPage as AccountantReportsPage, AnalyticsPage, ExpensesPage } from './pages/dashboard/accountant';
import { CashierDashboard } from './pages/dashboard/cashier/CashierDashboard';
import { NewSalePage } from './pages/dashboard/cashier/NewSalePage';
import { SalesListPage } from './pages/dashboard/cashier/SalesListPage';
import { StoreKeeperDashboard } from './pages/dashboard/storekeeper/StoreKeeperDashboard';
import { StoreKeeperInventoryPage } from './pages/dashboard/storekeeper/StoreKeeperInventoryPage';
import { ExpiryAlertsPage } from './pages/dashboard/storekeeper/ExpiryAlertsPage';
import { PharmacistDashboard, HistoryPage, InvoicesPage } from './pages/dashboard/pharmacist';
import { ChangePassword } from './pages/ChangePassword';
import { Toaster } from './components/ui/sonner';
import PricingPage from './pages/PricingPage';
import { useSubscriptionInitialization } from './hooks/useSubscriptionInit';
import { SubscriptionStatusGuard } from './components/ui/SubscriptionStatusGuard';
import { UpgradeModal } from './components/ui/UpgradeModal';
import Invoices from './pages/dashboard/owner/Invoices';
import AccountantInvoices from './pages/dashboard/accountant/Invoices';
import History from './pages/dashboard/accountant/History';
import HistoryCashier from './pages/dashboard/cashier/History';
import ForgotPassword from './pages/ForgotPassword';
import RetailDashboard from './pages/dashboard/retail/RetailDashboard';
import RetailMedicines from './pages/dashboard/retail/RetailMedicines';
import RetailSales from './pages/dashboard/retail/RetailSales';
import RetailStock from './pages/dashboard/retail/RetailStock';
import RetailExpenses from './pages/dashboard/retail/RetailExpenses';
import RetailReports from './pages/dashboard/retail/RetailReports';
import RetailStockRequestsPage from './pages/dashboard/retail/RetailStockRequestsPage';
import Users from './pages/dashboard/admin/Users';
import CashierInventoryPage from './pages/dashboard/cashier/Inventory';
import PendingRequest from './pages/dashboard/storekeeper/PendingRequest';
import WholesaleStockRequestsPage from './pages/dashboard/storekeeper/WholesaleStockRequestsPage';
import NotificationsPage from './pages/NotificationsPage';
import { OwnerSubscriptionPage } from './pages/dashboard/owner/SubscriptionPage';
import { PartialPayments } from './pages/dashboard/pharmacist/PartialPayments';
import useSubscriptionStore from './store/subscription.store';
import SupportCenter from './pages/dashboard/owner/SupportCenter';
import AdminSupport from './pages/dashboard/admin/AdminSupport';
import UserPageAdmin from './pages/dashboard/admin/Users';
import OwnerPendingRequest from './pages/dashboard/owner/InternalRequest';
import AccountantPendingRequest from './pages/dashboard/accountant/InternalRequest';
import PharmacistPendingRequest from './pages/dashboard/pharmacist/InternalRequest';
import Support from './pages/Support';
import Home from './pages/Home';
import Solutions from './components/homepage/Solutions';
import Demo from './components/homepage/Demo';
import About from './components/homepage/About';
import Contacts from './components/homepage/Contacts';
import Features from './components/homepage/Features';
import InsuranceRetail from './pages/dashboard/retail/InsuranceRetail';
import LowStockRetail from './pages/dashboard/retail/LowStockRetail';
import StockManagementPage from './pages/dashboard/storekeeper/StockManagementPage';
import { UsersRolesPage } from './pages/dashboard/owner/UsersRolesPage';
import { getRoutePermissions, hasAnyPermission } from './utils/permissions';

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
    </Router>
  );
}

export default App;
