import { useEffect, useState } from 'react';
import { CheckCheck, ChevronDown, Loader2, UserCog } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { authService } from '../../services/auth.service';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '../ui/dropdown-menu';

// Demo accounts only: lets one account switch between every role for quick demos.
const ROLE_OPTIONS = {
  OWNER: { label: 'Owner', path: '/dashboard/owner' },
  CASHIER: { label: 'Cashier', path: '/dashboard/cashier' },
  STORE_KEEPER: { label: 'Storekeeper', path: '/dashboard/storekeeper' },
  ACCOUNTANT: { label: 'Accountant', path: '/dashboard/accountant' },
  PHARMACIST: { label: 'Pharmacist', path: '/dashboard/pharmacist' },
  RETAIL: { label: 'Retail', path: '/dashboard/retail' },
};

export const RoleSwitcher = ({ className = '' }) => {
  const { user, tenantId, setAuth } = useAuth();
  const [roles, setRoles] = useState([]);
  const [currentRole, setCurrentRole] = useState(null);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    if (!tenantId) return;
    let cancelled = false;
    authService.getDemoRoles(tenantId)
      .then((data) => {
        if (cancelled || !data?.canSwitchRole) return;
        setRoles((data.roles || []).filter((r) => ROLE_OPTIONS[r]));
        setCurrentRole(data.currentRole);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [tenantId]);

  if (roles.length === 0) return null;

  const handleSwitch = async (newRole) => {
    if (switching || newRole === currentRole) return;
    setSwitching(true);
    try {
      const response = await authService.switchRole(tenantId, newRole);
      const payload = response?.data || response || {};
      const accessToken = payload?.token?.access;
      const refreshToken = payload?.token?.refresh;
      if (!accessToken) throw new Error('No token returned');

      const tenant = payload.tenant || {};
      const updatedUser = {
        ...(user || {}),
        role: payload.role,
        permissions: payload.permissions || [],
        tenant_id: tenant.id || tenantId,
        tenant_name: tenant.name || user?.tenant_name,
        currency: tenant.currency || user?.currency,
        business_type: (tenant.businessType || '').toUpperCase(),
        pharmacyType: tenant.pharmacyType,
        department: payload.department,
        department_type: payload.department,
        departmentType: payload.department,
        isCollaborativeRetail: payload.isCollaborativeRetail,
      };

      await setAuth(accessToken, updatedUser, updatedUser.currency);

      // Keep legacy token usage in sync for screens still reading these keys.
      const rememberMe = localStorage.getItem('remember_me') === 'true';
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('token', accessToken);
      if (refreshToken) storage.setItem('refresh_token', refreshToken);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      localStorage.setItem('tenant_id', updatedUser.tenant_id);

      // Full reload so every dashboard starts fresh with the new role.
      window.location.assign(`${ROLE_OPTIONS[newRole].path}?tenant=${updatedUser.tenant_id}`);
    } catch (error) {
      console.error('Failed to switch role:', error);
      alert(error.response?.data?.message || 'Failed to switch role. Please try again.');
      setSwitching(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={switching}
          className={`h-10 gap-2 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors duration-200 ${className}`}
        >
          {switching ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserCog className="h-4 w-4" />}
          <span className="max-w-[120px] truncate">
            {ROLE_OPTIONS[currentRole]?.label || 'Switch Role'}
          </span>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Switch Role (Demo)</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {roles.map((r) => (
          <DropdownMenuItem
            key={r}
            onClick={() => handleSwitch(r)}
            className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors duration-200"
          >
            <UserCog className="h-4 w-4 mr-2 opacity-70" />
            <span className="flex-1">{ROLE_OPTIONS[r].label}</span>
            {r === currentRole && <CheckCheck className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
