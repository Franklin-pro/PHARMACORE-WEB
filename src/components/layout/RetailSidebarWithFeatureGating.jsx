import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Receipt, 
  LogOut,
  AlertTriangle,
  Menu,
  File,
  X,
  User,
  Building2,
  DollarSign,
  PackageCheck,
  Clock,
  CheckCircle,
  BarChart3,
  Bell,
  Settings,
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../utils/cn';
import { retailsService } from '../../services/retails.service';
import { formatCompactNumber } from '../../utils/currency';
import { useFeature, FEATURES } from '../../utils/featureGating';
import { LockedMenuItem } from '../ui/FeatureGatingUI';

const retailNavigation = [
  { name: 'Dashboard', path: '/dashboard/retail', icon: LayoutDashboard, feature: null },
  { name: 'Medicines', path: '/dashboard/retail/medicines', icon: Package, feature: FEATURES.INVENTORY_MANAGEMENT },
  { name: 'Sales', path: '/dashboard/retail/sales', icon: ShoppingCart, feature: FEATURES.BASIC_SALES },
  { name: 'Expenses', path: '/dashboard/retail/expenses', icon: Receipt, feature: FEATURES.EXPENSE_TRACKING },
  { name: 'Expiring Medicines', path: '/dashboard/retail/expiring', icon: PackageCheck, feature: FEATURES.EXPIRY_ALERTS },
  { name: 'Reports', path: '/dashboard/retail/reports', icon: File, feature: FEATURES.FINANCIAL_REPORTS },
  { name: 'Approvals', path: '/dashboard/retail/approvals', icon: CheckCircle, feature: FEATURES.APPROVAL_WORKFLOW },
  { name: 'Analytics', path: '/dashboard/retail/analytics', icon: BarChart3, feature: FEATURES.ANALYTICS },
  { name: 'Notifications', path: '/dashboard/retail/notifications', icon: Bell, feature: FEATURES.SMS_NOTIFICATIONS },
  { name: 'Settings', path: '/dashboard/retail/settings', icon: Settings, feature: null },
];

/**
 * Example: RetailSidebar with Feature Gating Integration
 * This demonstrates how to add feature gating to existing components
 */
export const RetailSidebarWithFeatureGating = () => {
  const { logout, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [quickStats, setQuickStats] = useState({
    totalSales: 0,
    lowStockItems: 0,
    expiringMedicines: 0,
    totalMedicines: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);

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
    fetchQuickStats();
    const interval = setInterval(fetchQuickStats, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchQuickStats = async () => {
    try {
      setLoadingStats(true);
      const dashboard = await retailsService.getDashboard();

      if (dashboard?.success && dashboard.data) {
        setQuickStats({
          totalSales: dashboard.data.today?.revenue || 0,
          lowStockItems: dashboard.data.stock?.low_stock || 0,
          expiringMedicines: dashboard.data.expiring?.count || 0,
          totalMedicines: dashboard.data.stock?.total_medicines || 0
        });
      }
    } catch (error) {
      console.error('Error fetching retail stats:', error);
      setQuickStats({
        totalSales: 0,
        lowStockItems: 0,
        expiringMedicines: 0,
        totalMedicines: 0
      });
    } finally {
      setLoadingStats(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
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

  const handleUpgradeClick = () => {
    // navigate('/pricing');
  };

  // Navigation renderer with feature gating
  const renderNavItem = (item) => {
    const Icon = item.icon;
    const isActive = location.pathname === item.path;

    // If no feature required, render normally
    if (!item.feature) {
      return (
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
          <Icon size={20} />
          {!isCollapsed && <span className="flex-1">{item.name}</span>}
          {isCollapsed && (
            <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-sm rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
              {item.name}
            </div>
          )}
        </Link>
      );
    }

    // Check if feature is available
    const hasFeature = useFeature(item.feature);

    // If feature not available, show locked menu item
    if (!hasFeature) {
      return (
        <div key={item.name} className={isCollapsed ? "flex justify-center" : ""}>
          <LockedMenuItem
            icon={Icon}
            label={item.name}
            onUpgradeClick={handleUpgradeClick}
          />
        </div>
      );
    }

    // Feature is available, render normally
    return (
      <Link
        key={item.name}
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
        <Icon size={20} />
        {!isCollapsed && <span className="flex-1">{item.name}</span>}
        {isCollapsed && (
          <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-sm rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
            {item.name}
          </div>
        )}
      </Link>
    );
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
                  <h1 className="text-xl font-bold text-primary">Retail PMS</h1>
                  <span className="text-xs text-muted-foreground">Pharmacy Management</span>
                </div>
              </div>
            </>
          ) : (
            <div className="p-2 bg-primary/10 rounded-lg">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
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
              <p className="text-xs text-muted-foreground">Retail Pharmacist</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation with Feature Gating */}
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-1">
          {retailNavigation.map((item) => (
            <li key={item.name}>
              {renderNavItem(item)}
            </li>
          ))}
        </ul>
      </nav>

      {/* Quick Stats */}
      {!isCollapsed && (
        <div className="p-4 border-t">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">Quick Stats</p>
            
            {loadingStats ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 rounded-lg bg-muted animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                <div className="p-3 rounded-lg border bg-green-50 border-green-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <DollarSign size={16} className="text-green-600" />
                      <span className="text-xs font-medium text-muted-foreground">Today Sales</span>
                    </div>
                    <p className="text-sm font-bold text-green-600">{formatCompactNumber(quickStats.totalSales)}</p>
                  </div>
                </div>
                
                <div className="p-3 rounded-lg border bg-amber-50 border-amber-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={16} className="text-amber-600" />
                      <span className="text-xs font-medium text-muted-foreground">Low Stock</span>
                    </div>
                    <p className="text-sm font-bold text-amber-600">{formatCompactNumber(quickStats.lowStockItems)}</p>
                  </div>
                </div>
                
                <div className="p-3 rounded-lg border bg-red-50 border-red-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-red-600" />
                      <span className="text-xs font-medium text-muted-foreground">Expiring</span>
                    </div>
                    <p className="text-sm font-bold text-red-600">{formatCompactNumber(quickStats.expiringMedicines)}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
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

      {/* Collapsed Footer */}
      {isCollapsed && (
        <div className="p-4 border-t">
          <div className="flex flex-col items-center gap-2">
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

      {/* Mobile Sidebar */}
      {isMobile && isMobileOpen && (
        <>
          <div 
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
            onClick={closeMobileSidebar}
          />
          <div className="fixed left-0 top-0 h-screen flex-col bg-card border-r shadow-xl z-40 w-64">
            {sidebarContent}
          </div>
        </>
      )}
    </>
  );
};

export default RetailSidebarWithFeatureGating;
