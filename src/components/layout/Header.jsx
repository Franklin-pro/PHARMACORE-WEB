import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ownerService } from '../../services/owner.service';
import { notificationService } from '../../services/notification.service';
import { accountantService } from '../../services/accountant.service';
import { cashierService } from '../../services/cashier.service';
import { storekeeperService } from '../../services/storekeeper.service';
import { pharmacistService } from '../../services/pharmacist.service';
import { 
  Bell, 
  ChevronDown, 
  Building2, 
  CheckCheck, 
  Clock, 
  Mail,
  LogOut,
  User,
  Settings
} from 'lucide-react';
import { Button } from '../ui/button';
import { ThemeToggle } from '../ui/ThemeToggle';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '../ui/dropdown-menu';
import { Badge } from '../ui/badge';
import { Avatar, AvatarFallback } from '../ui/avatar';


  // format email like fra*****gmail.com
  const formatEmail = (email) => {
    if (!email) return 'User';
    // Safely handle email format
    const parts = email.split('@');
    if (parts.length !== 2) return email;
    const username = parts[0];
    const domain = parts[1];
    
    // Format username to show first 3 characters and hide the rest
    if (username.length <= 3) {
      return `${username}*****@${domain}`;
    }
    return `${username.substring(0, 3)}*****@${domain}`;
  };
// ============================================================================
// NOTIFICATION ITEM COMPONENT
// ============================================================================
const NotificationItem = ({ notification, onMarkAsRead, onDelete }) => {
  const getNotificationIcon = (title) => {
    const icons = {
      DELIVERY_READY: '🚚',
      PAYMENT_APPROVED: '💰',
      STOCK_ALERT: '⚠️',
      default: '📢'
    };
    return icons[title] || icons.default;
  };

  const getNotificationBadgeVariant = (title) => {
    const variants = {
      DELIVERY_READY: 'default',
      PAYMENT_APPROVED: 'default',
      STOCK_ALERT: 'destructive',
      default: 'secondary'
    };
    return variants[title] || variants.default;
  };

  

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };



  return (
    <div className="border-b last:border-b-0 border-gray-200 dark:border-gray-800 transition-all duration-200">
      <DropdownMenuItem 
        className="p-4 cursor-pointer focus:bg-transparent hover:bg-gray-50 dark:hover:bg-gray-800/60 active:bg-gray-100 dark:active:bg-gray-800 flex items-start justify-between"
        onClick={() => onMarkAsRead(notification.id)}
      >
        <div className="flex items-start w-full gap-3 flex-1">
          {/* Icon */}
          <div className="flex-shrink-0 mt-0.5">
            <div className="h-10 w-10 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-lg">
              {getNotificationIcon(notification.title)}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 space-y-2">
            {/* Header */}
            <div className="flex items-center gap-2 flex-wrap">
              <Badge 
                variant={getNotificationBadgeVariant(notification.title)}
                className="text-xs font-medium"
              >
                {notification.title.replace('_', ' ')}
              </Badge>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatTime(notification.createdAt)}
              </span>
            </div>

            {/* Title & Message */}
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground leading-tight">
                {notification.title}
              </p>
              <p className="text-sm text-muted-foreground dark:text-gray-400 leading-snug line-clamp-2">
                {notification.message}
              </p>
            </div>

            {/* Action hint */}
            <p className="text-xs text-primary hover:underline">
              Click to mark as read
            </p>
          </div>
        </div>

        {/* Delete Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(notification.id);
          }}
          className="ml-2 flex-shrink-0 text-gray-400 hover:text-red-600 transition-colors"
          title="Delete notification"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </DropdownMenuItem>
    </div>
  );
};

// ============================================================================
// NOTIFICATIONS DROPDOWN COMPONENT
// ============================================================================
const NotificationsDropdown = ({ notifications, onMarkAsRead, onMarkAllAsRead, onDelete }) => {
  const navigate = useNavigate();

  const unreadNotifications = notifications
    .filter(n => !n.is_read)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const latestUnread = unreadNotifications.slice(0, 3);
  const hasUnread = unreadNotifications.length > 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon"
          className="relative h-10 w-10 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors duration-200"
        >
          <Bell className="h-5 w-5" />
          {hasUnread && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 min-w-[20px] rounded-full p-0 px-1 flex items-center justify-center text-[10px] font-bold"
            >
              {unreadNotifications.length > 99 ? '99+' : unreadNotifications.length}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent 
        align="end" 
        className="w-[400px] p-0 border shadow-xl dark:border-gray-800 dark:bg-gray-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-800 bg-muted/30 dark:bg-gray-800/30">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <DropdownMenuLabel className="text-base font-semibold p-0">
              Notifications
            </DropdownMenuLabel>
            {hasUnread && (
              <Badge variant="secondary" className="text-xs">
                {unreadNotifications.length} new
              </Badge>
            )}
          </div>
          {hasUnread && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 px-3 text-xs hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors duration-200"
              onClick={(e) => {
                e.stopPropagation();
                onMarkAllAsRead();
              }}
            >
              <CheckCheck className="h-3.5 w-3.5 mr-1.5" />
              Mark all read
            </Button>
          )}
        </div>

        {/* Notifications List */}
        <div className="max-h-[400px] overflow-y-auto">
          {latestUnread.length > 0 ? (
            latestUnread.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onMarkAsRead={onMarkAsRead}
                onDelete={onDelete}
              />
            ))
          ) : (
            <div className="py-16 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                <Mail className="h-8 w-8 text-muted-foreground/50" />
              </div>
              <p className="text-sm font-medium text-foreground mb-1">
                All caught up!
              </p>
              <p className="text-xs text-muted-foreground">
                No new notifications at the moment
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        {hasUnread && (
          <>
            <DropdownMenuSeparator className="dark:border-gray-800" />
            <div className="p-3 bg-muted/20 dark:bg-gray-800/20">
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full justify-center h-9 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors duration-200"
                onClick={() => navigate('/notifications')}
              >
                View all notifications
                <Badge variant="secondary" className="ml-2 text-xs">
                  {unreadNotifications.length}
                </Badge>
              </Button>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// ============================================================================
// TENANT SWITCHER COMPONENT
// ============================================================================
const TenantSwitcher = ({ tenants, currentTenant, onSwitch }) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="sm"
          className="h-10 gap-2 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors duration-200"
        >
          <Building2 className="h-4 w-4" />
          <span className="max-w-[150px] truncate">
            {currentTenant?.name || 'Select Pharmacy'}
          </span>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Switch Pharmacy</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {tenants.length > 0 ? (
          tenants.map((tenant) => (
            <DropdownMenuItem 
              key={tenant.id}
              onClick={() => onSwitch(tenant)}
              className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors duration-200"
            >
              <Building2 className="h-4 w-4 mr-2 opacity-70" />
              <span className="flex-1">{tenant.name}</span>
              {tenant.id === currentTenant?.id && (
                <CheckCheck className="h-4 w-4 text-primary" />
              )}
            </DropdownMenuItem>
          ))
        ) : (
          <DropdownMenuItem disabled>
            No pharmacies available
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// ============================================================================
// USER MENU COMPONENT
// ============================================================================
const UserMenu = ({ user, role, onLogout }) => {
  const navigate = useNavigate();
  
  const getInitials = (email) => {
    if (!email) return 'U';
    return email.substring(0, 2).toUpperCase();
  };

  const formatRole = (role) => {
    if (!role) return 'User';
    return role.replace('_', ' ').toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          className="h-10 gap-2 px-2 hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors duration-200"
        >
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
              {getInitials(user?.email)}
            </AvatarFallback>
          </Avatar>
          <div className="hidden md:flex flex-col items-start">
            <span className="text-sm font-medium leading-none">
              {user?.email?.split('@')[0] || 'User'}
            </span>
            <span className="text-xs text-muted-foreground leading-none mt-1">
              {formatRole(role)}
            </span>
          </div>
          <ChevronDown className="h-4 w-4 opacity-50 hidden md:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="text-xs font-medium ">{formatEmail(user?.email)}</p>
            <p className="text-xs text-muted-foreground capitalize">{formatRole(role)}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {/* <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors duration-200">
          <User className="h-4 w-4 mr-2" />
          Profile
        </DropdownMenuItem> */}
        {role === 'OWNER' && (
          <DropdownMenuItem onClick={() => navigate('/dashboard/owner/settings')} className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors duration-200">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          onClick={onLogout}
          className="cursor-pointer text-destructive focus:text-destructive hover:bg-red-50 dark:hover:bg-red-950/20 active:bg-red-100 dark:active:bg-red-950/30 transition-colors duration-200"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// ============================================================================
// MAIN HEADER COMPONENT
// ============================================================================
export const Header = () => {
  const { user, role, tenantId, setAuth, switchTenant, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [currentTenant, setCurrentTenant] = useState(null);
  const notificationsRequestInFlight = useRef(false);
  const NOTIFICATION_POLL_INTERVAL_MS = 30000;

  const isOwner = role === 'OWNER';
  const isSuperAdmin = role === 'SUPER_ADMIN';

  // ============================================================================
  // EFFECTS
  // ============================================================================
  useEffect(() => {
    const controller = new AbortController();
    if (isOwner) {
      fetchTenants();
    }
    return () => controller.abort();
  }, [isOwner, tenantId]);

  useEffect(() => {
    if (tenants.length > 0) {
      const selected = tenants.find((t) => t.id === tenantId);
      setCurrentTenant(selected || null);
    }
  }, [tenants, tenantId]);

  useEffect(() => {
    if (isSuperAdmin) {
      return;
    }

    fetchNotifications();
    const intervalId = setInterval(() => {
      fetchNotifications();
    }, NOTIFICATION_POLL_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [isSuperAdmin, role, tenantId]);

  // ============================================================================
  // DATA FETCHING
  // ============================================================================
  const fetchTenants = async () => {
    try {
      const data = await ownerService.getTenants();
      const tenantsArray = data?.tenant || data?.results || data || [];
      const mappedTenants = Array.isArray(tenantsArray) 
        ? tenantsArray.map(t => ({
            id: t.tenantId || t.id,
            name: t.tenantName || t.name
          }))
        : [];
      setTenants(mappedTenants);
      const current = mappedTenants.find(t => t.id === tenantId);
      setCurrentTenant(current);
    } catch (error) {
      if (error.code !== 'ECONNABORTED' && error.code !== 'ERR_CANCELED') {
        console.error('Failed to fetch tenants:', error);
      }
      setTenants([]);
    }
  };

  const fetchNotifications = async () => {
    if (isSuperAdmin || notificationsRequestInFlight.current) return;

    try {
      notificationsRequestInFlight.current = true;
      let data = null;

      if (role === 'OWNER') {
        data = await ownerService.getNotifications();
      } else if (role === 'ACCOUNTANT') {
        data = await accountantService.getNotifications();
      } else if (role === 'PHARMACIST') {
        data = await pharmacistService.getNotifications();
      } else if (role === 'CASHIER') {
        data = await cashierService.getNotifications();
      } else if (role === 'STORE_KEEPER') {
        data = await storekeeperService.getNotifications();
      }

      const notificationsArray = data?.results || data?.data || data || [];
      setNotifications(Array.isArray(notificationsArray) ? notificationsArray : []);
    } catch (error) {
      if (error.code !== 'ECONNABORTED' && error.code !== 'ERR_CANCELED') {
        console.error('Failed to fetch notifications:', error);
      }
      setNotifications([]);
    } finally {
      notificationsRequestInFlight.current = false;
    }
  };

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================
  const handleTenantSwitch = async (tenant) => {
    if (!tenant?.id || tenant.id === tenantId) {
      return;
    }

    try {
      const response = await ownerService.switchTenant({ tenantId: tenant.id });
      const responseData = response?.data || response || {};
      const payload = responseData?.data || responseData;

      const switchedTenant = payload?.tenant || tenant;
      const switchedTenantId = switchedTenant?.id || tenant.id;
      const switchedTenantName = switchedTenant?.name || tenant.name;
      const switchedCurrency = switchedTenant?.currency || 'RWF';
      const accessToken = payload?.token?.access;
      const refreshToken = payload?.token?.refresh;

      const updatedUser = {
        ...(user || {}),
        role: payload?.role || user?.role || role,
        tenant_id: switchedTenantId,
        tenant_name: switchedTenantName,
        currency: switchedCurrency
      };

      if (accessToken) {
        await setAuth(accessToken, updatedUser, switchedCurrency);

        // Keep legacy token usage in sync for screens still reading these keys.
        const rememberMe = localStorage.getItem('remember_me') === 'true';
        if (rememberMe) {
          localStorage.setItem('token', accessToken);
        } else {
          sessionStorage.setItem('token', accessToken);
        }

        if (refreshToken) {
          if (rememberMe) {
            localStorage.setItem('refresh_token', refreshToken);
          } else {
            sessionStorage.setItem('refresh_token', refreshToken);
          }
        }

        localStorage.setItem('user', JSON.stringify(updatedUser));
        localStorage.setItem('tenant_id', switchedTenantId);
      }

      switchTenant(switchedTenantId, switchedTenantName, switchedCurrency);
      setCurrentTenant({
        id: switchedTenantId,
        name: switchedTenantName
      });
      setNotifications([]);
      navigate(0);
    } catch (error) {
      console.error('Failed to switch tenant:', error);
    }
  };

  const markNotificationAsRead = async (id) => {
    try {
      // Call API to mark as read
      if (role === 'OWNER') {
        await ownerService.markNotificationAsRead(id);
      } else if (role === 'ACCOUNTANT') {
        await notificationService.markNotificationAsRead(id);
      } else if (role === 'PHARMACIST') {
        await notificationService.markNotificationAsRead(id);
      } else if (role === 'CASHIER') {
        await notificationService.markNotificationAsRead(id);
      } else if (role === 'STORE_KEEPER') {
        await notificationService.markNotificationAsRead(id);
      }
      
      // Update local state
      setNotifications(prev => prev.map(notification => 
        notification.id === id ? { ...notification, is_read: true } : notification
      ));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const deleteNotification = async (id) => {
    try {
      // Call API to delete
      if (role === 'OWNER') {
        await ownerService.deleteNotification(id);
      } else if (role === 'ACCOUNTANT') {
        await notificationService.deleteNotification(id);
      } else if (role === 'PHARMACIST') {
        await notificationService.deleteNotification(id);
      } else if (role === 'CASHIER') {
        await notificationService.deleteNotification(id);
      } else if (role === 'STORE_KEEPER') {
        await notificationService.deleteNotification(id);
      }
      
      // Remove from local state
      setNotifications(prev => prev.filter(notification => notification.id !== id));
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      // Call API for each unread notification
      const unreadNotifications = notifications.filter(n => !n.is_read);
      for (const notification of unreadNotifications) {
        if (role === 'OWNER') {
          await ownerService.markNotificationAsRead(notification.id);
        } else {
          await notificationService.markNotificationAsRead(notification.id);
        }
      }
      
      // Update local state
      setNotifications(prev => prev.map(notification => ({
        ...notification,
        is_read: true
      })));
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  const getDashboardTitle = () => {
    if (isSuperAdmin) return 'System Administration';
    if (role) return `${role.replace('_', ' ')} Dashboard`;
    return 'Dashboard';
  };

  // ============================================================================
  // RENDER
  // ============================================================================
  return (
    <header className="sticky top-0 z-50 h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Left Section - Title */}
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold tracking-tight">
            {getDashboardTitle()}
          </h1>
        </div>

        {/* Right Section - Actions */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Tenant Switcher - Only for OWNER */}
          {isOwner && (
            <TenantSwitcher 
              tenants={tenants}
              currentTenant={currentTenant}
              onSwitch={handleTenantSwitch}
            />
          )}

          {/* Notifications - Only for non-SUPER_ADMIN */}
          {!isSuperAdmin && (
            <NotificationsDropdown 
              notifications={notifications}
              onMarkAsRead={markNotificationAsRead}
              onMarkAllAsRead={markAllNotificationsAsRead}
              onDelete={deleteNotification}
            />
          )}

          {/* Divider */}
          <div className="h-8 w-px bg-border hidden md:block" />

          {/* User Menu */}
          <UserMenu 
            user={user}
            role={role}
            onLogout={logout}
          />
        </div>
      </div>
    </header>
  );
};
