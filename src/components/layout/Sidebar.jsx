import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  FileText, 
  Users, 
  Settings, 
  LogOut,
  AlertCircle,
  TrendingUp,
  ChevronDown,
  ChevronRight,
  History,
  Pill,
  FileCheck,
  BarChart3,
  Receipt,
  Bell,
  Menu,
  X,
  User,
  Building2,
  DollarSign,
  PackageCheck,
  Clock,
  TrendingDown,
  AlertTriangle,
  Users2,
  WalletCards,
  Watch
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../utils/cn';
import { ownerService } from '../../services/owner.service';

const roleNavigation = {
  OWNER: [
    { name: 'Dashboard', path: '/dashboard/owner', icon: LayoutDashboard },
    { name: 'Sales', path: '/dashboard/owner/sales', icon: ShoppingCart },
    { name: 'Inventory', path: '/dashboard/owner/inventory', icon: Package },
    { name: 'Expenses', path: '/dashboard/owner/expenses', icon: Receipt },
    { name: 'Invoices', path: '/dashboard/owner/invoices', icon: TrendingUp },
    { name: 'Reports', path: '/dashboard/owner/reports', icon: FileText },
    { name: 'Expiry Alerts', path: '/dashboard/owner/expiry', icon: AlertCircle },
    { name: 'Users', path: '/dashboard/owner/users', icon: Users },
    { name: 'Subscription', path: '/dashboard/owner/subscriptions', icon: WalletCards },
    { name: 'Notifications', path: '/dashboard/owner/notifications', icon: Bell },
    { name: 'Settings', path: '/dashboard/owner/settings', icon: Settings },
  ],
  ACCOUNTANT: [
    { name: 'Dashboard', path: '/dashboard/accountant', icon: LayoutDashboard },
    { name: 'Sales', path: '/dashboard/accountant/sales', icon: ShoppingCart },
    { name: 'Expenses', path: '/dashboard/accountant/expenses', icon: Receipt },
    { name: 'Invoices', path: '/dashboard/accountant/invoices', icon: TrendingUp },
    { name: 'Reports', path: '/dashboard/accountant/reports', icon: FileText },
    { name: 'History', path: '/dashboard/accountant/history', icon: History },
    { name: 'Analytics', path: '/dashboard/accountant/analytics', icon: BarChart3 },
    { name: 'Billing', path: '/dashboard/accountant/billing', icon: WalletCards },
  ],
  CASHIER: [
    { name: 'Dashboard', path: '/dashboard/cashier', icon: LayoutDashboard },
    { 
      name: 'Sales', 
      icon: ShoppingCart,
      submenu: [
        { name: 'New Sale', path: '/dashboard/cashier/new-sale' },
        { name: 'Sales List', path: '/dashboard/cashier/sales' },
        { name: 'Refunds', path: '/dashboard/cashier/refunds' }
      ]
    },
    { name: 'History', path: '/dashboard/cashier/history', icon: History },
    { name: 'Inventory', path: '/dashboard/cashier/inventory', icon: Package },
  ],
  STORE_KEEPER: [
    { name: 'Dashboard', path: '/dashboard/storekeeper', icon: LayoutDashboard },
    { name: 'Inventory', path: '/dashboard/storekeeper/inventory', icon: Package },
    { name: 'Add Stock', path: '/dashboard/storekeeper/add-stock', icon: Package },
    { name: 'Request', path: '/dashboard/storekeeper/request', icon: History },
    { name: 'Expiry Alerts', path: '/dashboard/storekeeper/expiry', icon: AlertCircle },
  ],
  PHARMACIST: [
    { name: 'Dashboard', path: '/dashboard/pharmacist', icon: LayoutDashboard },
    { name: 'Partial Payments', path: '/dashboard/pharmacist/partial', icon: Pill },
    { name: 'History', path: '/dashboard/pharmacist/history', icon: History },
    { name: 'Approval-Pending', path: '/dashboard/pharmacist/approvals', icon: FileCheck },
    { name: 'Invoices', path: '/dashboard/pharmacist/invoices', icon: FileText },
  ],
  RETAIL: [
    { name: 'Dashboard', path: '/retail', icon: LayoutDashboard },
    { name: 'Medicines', path: '/retail/medicines', icon: Package },
    { name: 'Sales', path: '/retail/sales', icon: ShoppingCart },
    { name: 'Expenses', path: '/retail/expenses', icon: Receipt },
    { name: 'Stock', path: '/retail/stock', icon: PackageCheck },
  ],
  SUPER_ADMIN:[
    { name: 'Dashboard', path: '/dashboard/admin', icon: LayoutDashboard },
    { name: 'Tenants', path: '/dashboard/admin/tenants', icon: Users2 },
    { name: 'Users', path: '/dashboard/admin/users', icon: Users2 },
    { name: 'Subscription', path: '/dashboard/admin/subscriptions', icon: WalletCards },
    { name: 'Plans', path: '/dashboard/admin/plans', icon: Settings },
    { name: 'AuditLogs', path: '/dashboard/admin/audit-logs', icon: Watch },
  ]
};

export const Sidebar = () => {
  const { role, logout, user, tenantId } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [openMenus, setOpenMenus] = useState({});
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [quickStats, setQuickStats] = useState({
    totalSales: 0,
    lowStockItems: 0,
    expiringMedicines: 0,
    pendingInvoices: 0,
    totalMedicines: 0,
    unreadNotifications: 0,
    pendingApprovals: 0,
    expiringAlerts: 0,
    pendingRefunds: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [error, setError] = useState(null);

  // Determine navigation based on business type for PHARMACIST role
  const getNavigationForRole = () => {
    if (role === 'PHARMACIST' && user?.pharmacyType === 'RETAIL') {
      return roleNavigation['RETAIL'] || [];
    }
    return roleNavigation[role] || [];
  };

  // Memoize navigation with real-time badges - ONLY for notifications
  const navigation = useMemo(() => {
    const baseNavigation = getNavigationForRole();
    
    return baseNavigation.map(item => {
      // ONLY add badge for Notifications menu item with unread notification count
      if (item.name === 'Notifications' && quickStats.unreadNotifications > 0) {
        return { ...item, badge: quickStats.unreadNotifications };
      }
      // Return item without badge for all other menu items
      return item;
    });
  }, [role, user?.pharmacyType, quickStats.unreadNotifications]); // Added pharmacyType dependency

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768 && window.innerWidth < 1024) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    // Only fetch stats if not SUPER_ADMIN
    if (role !== 'SUPER_ADMIN') {
      fetchQuickStats();
      
      // Refresh stats every 5 minutes
      const interval = setInterval(fetchQuickStats, 5 * 60 * 1000);
      
      return () => clearInterval(interval);
    }
  }, [role, tenantId]);

  const fetchQuickStats = async () => {
    // Skip fetching stats for SUPER_ADMIN
    if (role === 'SUPER_ADMIN') {
      setLoadingStats(false);
      return;
    }

    // For OWNER role, use ownerService
    if (role === 'OWNER') {
      try {
        setLoadingStats(true);
        setError(null);
        
        const dashboardData = await ownerService.getDashboard();
        const data = dashboardData?.data || dashboardData || {};
        
        setQuickStats({
          totalSales: data.totalSales || 0,
          lowStockItems: data.lowStock || 0,
          expiringMedicines: data.expiring || 0,
          pendingInvoices: data.partiallyPaidInvoices?.length || 0,
          totalMedicines: data.totalMedicines || 0,
          unreadNotifications: 0,
          pendingApprovals: 0,
          expiringAlerts: data.expiring || 0,
          pendingRefunds: 0
        });
      } catch (err) {
        if (err.code !== 'ECONNABORTED' && err.code !== 'ERR_CANCELED') {
          console.error('Error fetching quick stats:', err);
          setError('Failed to load statistics');
        }
      } finally {
        setLoadingStats(false);
      }
      return;
    }

    // For other roles, skip for now
    setLoadingStats(false);
  };


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleMenu = (itemName) => {
    setOpenMenus(prev => ({
      ...prev,
      [itemName]: !prev[itemName]
    }));
  };

  const toggleSidebar = () => {
    if (isMobile) {
      setIsMobileOpen(!isMobileOpen);
    } else {
      setIsCollapsed(!isCollapsed);
    }
  };

  const closeMobileSidebar = () => {
    if (isMobile) {
      setIsMobileOpen(false);
    }
  };
  // FORMAT AMOUNT TO K IN THOUSANDS AND M IN MILLIONS
  const formatAmount = (amount) => {
    if (amount >= 1000000) {
      return ` ${Math.round(amount / 1000000)}M`;
    }
    if (amount >= 1000) {
      return ` ${Math.round(amount / 1000)}K`;
    }
    return ` ${amount}`;
  };


  const getRoleSpecificStats = () => {
    // Hide quick stats for CASHIER and STORE_KEEPER
    if (role === 'CASHIER' || role === 'STORE_KEEPER' || role=== 'SUPER_ADMIN') {
      return [];
    }
    
    const stats = [];
    
    // Today's Sales (for relevant roles)
    if (['OWNER', 'ACCOUNTANT'].includes(role)) {
      stats.push({
        label: "Today's Sales",
        value: formatAmount(quickStats.totalSales),
        icon: DollarSign,
        color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
      });
    }
    
    // Low Stock (for relevant roles)
    if (['OWNER', 'PHARMACIST'].includes(role)) {
      stats.push({
        label: "Low Stock",
        value: quickStats.lowStockItems,
        icon: AlertTriangle,
        color: "text-amber-600",
        bgColor: "bg-amber-50",
        borderColor: "border-amber-200",
        unit: "items",
      });
    }
    
    // Expiring Soon (for relevant roles)
    if (['OWNER', 'PHARMACIST'].includes(role)) {
      stats.push({
        label: "Expiring Soon",
        value: quickStats.expiringMedicines,
        icon: Clock,
        color: "text-red-600",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
        unit: "items",
      });
    }
    
    // Pending Invoices (for ACCOUNTANT and OWNER)
    if (role === 'ACCOUNTANT' || role === 'OWNER') {
      stats.push({
        label: "Pending Invoices",
        value: quickStats.pendingInvoices,
        icon: TrendingDown,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        unit: "invoices",
      });
    }
    
    // Total Medicines (for OWNER only - removed from STORE_KEEPER)
    if (role === 'OWNER') {
      stats.push({
        label: "Total Medicines",
        value: quickStats.totalMedicines,
        icon: PackageCheck,
        color: "text-purple-600",
        bgColor: "bg-purple-50",
        borderColor: "border-purple-200",
        unit: "types",
      });
    }
    
    // Pending Approvals (for PHARMACIST and OWNER)
    if (role === 'PHARMACIST' || role === 'OWNER') {
      stats.push({
        label: "Pending Approvals",
        value: quickStats.pendingApprovals,
        icon: FileCheck,
        color: "text-indigo-600",
        bgColor: "bg-indigo-50",
        borderColor: "border-indigo-200",
        unit: "items",
      });
    }

    return stats.slice(0, isCollapsed ? 2 : 3);
  };

  const shouldShowQuickStats = !isCollapsed && role !== 'CASHIER' && role !== 'STORE_KEEPER';

  const sidebarContent = (
    <>
      {/* Header */}
      <div className="p-4 border-b bg-gradient-to-r from-primary/5 to-primary/10">
        <div className={cn(
          "flex items-center transition-all duration-300",
          isCollapsed ? "justify-center" : "justify-between"
        )}>
          {!isCollapsed ? (
            <>
              <div className="flex items-center gap-2">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-primary">PMS Pro</h1>
                  <span className="text-xs text-muted-foreground">Pharmacy Management</span>
                </div>
              </div>
              <button
                onClick={toggleSidebar}
                className="p-1.5 hover:bg-accent rounded-md transition-colors"
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <ChevronRight className={cn(
                  "h-4 w-4 transition-transform",
                  isCollapsed ? "rotate-180" : ""
                )} />
              </button>
            </>
          ) : (
            <button
              onClick={toggleSidebar}
              className="p-1.5 hover:bg-accent rounded-md transition-colors"
              aria-label="Expand sidebar"
            >
              <Building2 className="h-6 w-6 text-primary" />
            </button>
          )}
        </div>
      </div>

      {/* User Profile */}
      {!isCollapsed && (
        <div className="p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-muted-foreground capitalize">
                {role?.toLowerCase()?.replace('_', ' ') || 'Staff'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || 
              (item.submenu && item.submenu.some(subItem => location.pathname === subItem.path));
            const hasSubmenu = item.submenu && item.submenu.length > 0;
            const isOpen = openMenus[item.name];
            
            return (
              <li key={item.name}>
                {hasSubmenu ? (
                  <>
                    <button
                      onClick={() => toggleMenu(item.name)}
                      className={cn(
                        "flex items-center w-full gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                        isActive 
                          ? "bg-primary text-primary-foreground shadow-sm" 
                          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                        isCollapsed && "justify-center"
                      )}
                      aria-expanded={isOpen}
                    >
                      <div className="relative">
                        <Icon size={20} />
                        {/* Only show badge for Notifications item if badge exists and is greater than 0 */}
                        {item.name === 'Notifications' && 'badge' in item && item.badge > 0 && !isCollapsed && (
                          <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                            {item.badge > 99 ? '99+' : item.badge}
                          </span>
                        )}
                      </div>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">{item.name}</span>
                          {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </>
                      )}
                    </button>
                    {!isCollapsed && isOpen && (
                      <ul className="ml-4 mt-1 space-y-1 border-l border-border pl-2">
                        {item.submenu.map((subItem) => {
                          const isSubActive = location.pathname === subItem.path;
                          return (
                            <li key={subItem.path}>
                              <Link
                                to={subItem.path}
                                onClick={closeMobileSidebar}
                                className={cn(
                                  "flex items-center gap-2 px-3 py-2 rounded-md transition-colors text-sm",
                                  isSubActive
                                    ? 'text-primary font-medium bg-primary/10'
                                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                                )}
                              >
                                <div className={cn(
                                  "h-1.5 w-1.5 rounded-full transition-all",
                                  isSubActive ? "bg-primary scale-125" : "bg-border"
                                )} />
                                <span>{subItem.name}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </>
                ) : (
                  <Link
                    to={item.path}
                    onClick={closeMobileSidebar}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 relative group",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                      isCollapsed && "justify-center"
                    )}
                  >
                    <div className="relative">
                      <Icon size={20} />
                      {/* Only show badge for Notifications item if badge exists and is greater than 0 */}
                      {item.name === 'Notifications' && 'badge' in item && item.badge > 0 && !isCollapsed && (
                        <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                          {item.badge > 99 ? '99+' : item.badge}
                        </span>
                      )}
                    </div>
                    {!isCollapsed && (
                      <>
                        <span className="flex-1">{item.name}</span>
                        {/* Only show badge for Notifications item if badge exists and is greater than 0 */}
                        {item.name === 'Notifications' && 'badge' in item && item.badge > 0 && (
                          <span className="h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
                            {item.badge > 99 ? '99+' : item.badge}
                          </span>
                        )}
                      </>
                    )}
                    {/* Only show dot indicator for Notifications if badge exists and is greater than 0 */}
                    {item.name === 'Notifications' && 'badge' in item && item.badge > 0 && isCollapsed && (
                      <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive" />
                    )}
                    {/* Tooltip for collapsed state */}
                    {isCollapsed && (
                      <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-sm rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                        {item.name}
                        {item.name === 'Notifications' && 'badge' in item && item.badge > 0 && (
                          <span className="ml-2 text-xs bg-destructive text-destructive-foreground px-1.5 py-0.5 rounded-full">
                            {item.badge > 99 ? '99+' : item.badge}
                          </span>
                        )}
                      </div>
                    )}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Quick Stats Section (Hidden for cashiers and storekeepers) */}
      {shouldShowQuickStats && (
        <div className="p-4 border-t">
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-foreground">Quick Stats</p>
              <button
                onClick={fetchQuickStats}
                disabled={loadingStats}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                aria-label="Refresh statistics"
              >
                {loadingStats ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>
            
            {error ? (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertTriangle size={12} />
                  {error}
                </p>
              </div>
            ) : loadingStats ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 rounded-lg bg-muted animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                {getRoleSpecificStats().map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={index}
                      className={cn(
                        "p-3 rounded-lg border dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 transition-all duration-200 hover:shadow-sm",
                        stat.bgColor,
                        stat.borderColor

                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={cn("p-1.5 rounded-md", stat.bgColor)}>
                            <Icon size={16} className={stat.color} />
                          </div>
                          <span className="text-xs font-medium text-muted-foreground">
                            {stat.label}
                          </span>
                        </div>
                        <div className="text-right">
                          <p className={cn("text-sm font-bold", stat.color)}>
                            {stat.value}
                          </p>
                          {stat.unit && (
                            <p className="text-xs text-muted-foreground">
                              {stat.unit}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
          {/* Logout Button */}
          <div className="mt-4 pt-4 border-t">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 hover:bg-destructive/10 hover:text-destructive"
              onClick={handleLogout}
            >
              <LogOut size={20} />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      )}

      {/* Logout only for cashiers and storekeepers when sidebar is not collapsed but quick stats are hidden */}
      {(role === 'CASHIER' || role === 'STORE_KEEPER') && !isCollapsed && (
        <div className="p-4 border-t">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 hover:bg-destructive/10 hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut size={20} />
            <span>Logout</span>
          </Button>
        </div>
      )}

      {/* Collapsed Sidebar Footer */}
      {isCollapsed && (
        <div className="p-4 border-t">
          <div className="flex flex-col items-center gap-2">
            {/* Don't show quick stats for cashiers and storekeepers even in collapsed mode */}
            {!['CASHIER', 'STORE_KEEPER'].includes(role) && !loadingStats && quickStats && (
              <>
                <div className="relative group">
                  <DollarSign size={20} className="text-green-600" />
                  <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-sm rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    Sales: {formatCurrency(quickStats.totalSales)}
                  </div>
                </div>
                <div className="relative group">
                  <AlertTriangle size={20} className="text-amber-600" />
                  <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-sm rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                    Low Stock: {quickStats.lowStockItems}
                  </div>
                </div>
              </>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-destructive/10 hover:text-destructive"
              onClick={handleLogout}
              title="Logout"
            >
              <LogOut size={20} />
            </Button>
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      {isMobile && (
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 p-2 rounded-md bg-card border shadow-md lg:hidden"
          aria-label="Toggle menu"
        >
          {isMobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      )}

      {/* Desktop Sidebar */}
      <div className={cn(
        "hidden lg:flex h-screen flex-col bg-card border-r transition-all duration-300 ease-in-out",
        isCollapsed ? "w-16" : "w-64"
      )}>
        {sidebarContent}
      </div>

      {/* Mobile Sidebar Overlay */}
      {isMobile && isMobileOpen && (
        <>
          <div 
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
            onClick={closeMobileSidebar}
            aria-hidden="true"
          />
          <div className={cn(
            "fixed left-0 top-0 h-screen flex-col bg-card border-r shadow-xl z-40 transition-transform duration-300 ease-in-out",
            isMobileOpen ? "translate-x-0" : "-translate-x-full",
            "w-64"
          )}>
            {sidebarContent}
          </div>
        </>
      )}
    </>
  );
};
