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
  LifeBuoy,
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
  Watch,
  User2,
  ScanBarcode,
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../utils/cn';
import { ownerService } from '../../services/owner.service';
import { getRoutePermissions, hasAnyPermission } from '../../utils/permissions';

const roleNavigation = {
  OWNER: [
    { name: 'Dashboard', path: '/dashboard/owner', icon: LayoutDashboard },
    { name: 'Sales', path: '/dashboard/owner/sales', icon: ShoppingCart },
    { name: 'Inventory', path: '/dashboard/owner/inventory', icon: Package, permission: ['inventory.view', 'medicine.add', 'medicine.import'] },
    { name: 'Stock Management', path: '/dashboard/owner/stock-management', icon: PackageCheck, permission: ['inventory.receive', 'inventory.adjust', 'inventory.transfer', 'inventory.view_movements'] },
    { name: 'Expenses', path: '/dashboard/owner/expenses', icon: Receipt },
    { name: 'Invoices', path: '/dashboard/owner/invoices', icon: TrendingUp },
    { name: 'Reports', path: '/dashboard/owner/reports', icon: FileText },
    { name: 'Expiry Alerts', path: '/dashboard/owner/expiry', icon: AlertCircle },
    // { name: 'Users', path: '/dashboard/owner/users', icon: Users },
    { name: 'Subscription', path: '/dashboard/owner/subscriptions', icon: WalletCards },
    { name: 'Retail Requests', path: '/dashboard/owner/retail-requests', icon: User2 },
    // { name: 'Notifications', path: '/dashboard/owner/notifications', icon: Bell },
    { name: 'Support Center', path: '/dashboard/owner/support', icon: LifeBuoy },
     { name: 'Internal Request', path: '/dashboard/owner/request', icon: History },
    {
      name: 'Settings',
      path: '/dashboard/owner/settings',
      icon: Settings,
      submenu: [
        { name: 'General Settings', path: '/dashboard/owner/settings' },
        {
          name: 'Users & Roles',
          path: '/dashboard/owner/settings/users-roles',
          permission: ['users.view', 'roles.view', 'permissions.view'],
        },
      ],
    },
  ],
  ACCOUNTANT: [
    { name: 'Dashboard', path: '/dashboard/accountant', icon: LayoutDashboard },
    { name: 'Sales', path: '/dashboard/accountant/sales', icon: ShoppingCart },
    { name: 'Expenses', path: '/dashboard/accountant/expenses', icon: Receipt },
    { name: 'Invoices', path: '/dashboard/accountant/invoices', icon: TrendingUp },
    { name: 'Retail Requests', path: '/dashboard/accountant/retail-requests', icon: User2 },
    { name: 'Reports', path: '/dashboard/accountant/reports', icon: FileText },
    { name: 'History', path: '/dashboard/accountant/history', icon: History },
    { name: 'Analytics', path: '/dashboard/accountant/analytics', icon: BarChart3 },
     { name: 'Internal Request', path: '/dashboard/accountant/request', icon: History },
    // { name: 'Billing', path: '/dashboard/accountant/billing', icon: WalletCards },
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
    { name: 'Dashboard', path: '/dashboard/storekeeper', icon: LayoutDashboard, permission: ['inventory.view', 'reports.expiry', 'orders.view', 'sales.view'] },
    { name: 'Inventory', path: '/dashboard/storekeeper/inventory', icon: Package, permission: ['inventory.view', 'medicine.add', 'medicine.import'] },
    { name: 'Stock Management', path: '/dashboard/storekeeper/stock-management', icon: PackageCheck, permission: ['inventory.receive', 'inventory.adjust', 'inventory.transfer', 'inventory.view_movements'] },
    { name: 'Retail Requests', path: '/dashboard/storekeeper/retail-requests', icon: User2, permission: ['orders.view'] },
    { name: 'Internal Request', path: '/dashboard/storekeeper/request', icon: History, permission: ['sales.view'] },
    { name: 'Expiry Alerts', path: '/dashboard/storekeeper/expiry', icon: AlertCircle, permission: ['reports.expiry'] },
  ],
  PHARMACIST: [
    { name: 'Dashboard', path: '/dashboard/pharmacist', icon: LayoutDashboard },
    { name: 'Partial Payments', path: '/dashboard/pharmacist/partial', icon: Pill },
    { name: 'History', path: '/dashboard/pharmacist/history', icon: History },
    { name: 'Expiring Medicine', path: '/dashboard/pharmacist/expiry', icon: AlertCircle },
    { name: 'Invoices', path: '/dashboard/pharmacist/invoices', icon: FileText },
     { name: 'Internal Request', path: '/dashboard/pharmacist/request', icon: History },
    { name: 'Inventory', path: '/dashboard/pharmacist/inventory', icon: Package },
    { name: 'Retail Requests', path: '/dashboard/pharmacist/retail-requests', icon: User2 },
  ],
  RETAIL: [
    { name: 'Dashboard', path: '/dashboard/retail', icon: LayoutDashboard },
    { name: 'Medicines', path: '/dashboard/retail/medicines', icon: Package },
    { name: 'Sales', path: '/dashboard/retail/sales', icon: ShoppingCart },
    { name: 'Expenses', path: '/dashboard/retail/expenses', icon: Receipt },
    { name: 'Stock', path: '/dashboard/retail/expiring', icon: PackageCheck },
  ],
  SUPER_ADMIN:[
    { name: 'Dashboard', path: '/dashboard/admin', icon: LayoutDashboard },
    { name: 'Tenants', path: '/dashboard/admin/tenants', icon: Users2 },
    { name: 'Users', path: '/dashboard/admin/users', icon: Users2 },
    { name: 'Subscription', path: '/dashboard/admin/subscriptions', icon: WalletCards },
    { name: 'Plans', path: '/dashboard/admin/plans', icon: Settings },
    { name: 'AuditLogs', path: '/dashboard/admin/audit-logs', icon: Watch },
    { name: 'Support Tickets', path: '/dashboard/admin/support', icon: LifeBuoy },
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

  // Determine navigation based on business type for PHARMACIST role
  const getNavigationForRole = () => {
    const baseNavigation = role === 'PHARMACIST' && user?.pharmacyType === 'RETAIL'
      ? roleNavigation.RETAIL || []
      : roleNavigation[role] || [];

    const roleItems = baseNavigation.flatMap((item) => {
      const permissions = item.permission || getRoutePermissions(item.path);
      const canAccessItem = !permissions || hasAnyPermission(user, permissions);
      if (!item.submenu) return canAccessItem ? [item] : [];
      const submenu = item.submenu.filter(
        (subItem) => {
          const subPermissions = subItem.permission || getRoutePermissions(subItem.path);
          return !subPermissions || hasAnyPermission(user, subPermissions);
        }
      );
      return canAccessItem || submenu.length ? [{ ...item, submenu }] : [];
    });

    return [...roleItems, 
      // { name: 'Barcode Scanner', path: '/barcode-scanner', icon: ScanBarcode }
    ];
  };

  // Memoize navigation with real-time badges - ONLY for notifications
  const navigation = useMemo(() => {
    const baseNavigation = getNavigationForRole();
    
    return baseNavigation.map(item => {
      // ONLY add badge for Notifications menu item with unread notification count
      if (item.name === 'Notifications') {
        return { ...item };
      }
      // Return item without badge for all other menu items
      return item;
    });
  }, [role, user]); // Keep permission-gated navigation in sync with refreshed auth claims.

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
