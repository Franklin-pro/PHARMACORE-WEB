const permissionValues = (user) => {
  const permissions =
    user?.permissions ??
    user?.permission_codes ??
    user?.user_permissions ??
    user?.authorities ??
    [];

  if (!Array.isArray(permissions)) {
    return [];
  }

  return permissions
    .map((permission) => {
      if (typeof permission === 'string') return permission;
      return permission?.code || permission?.key || permission?.name;
    })
    .filter(Boolean);
};

const hasExplicitPermissions = (user) =>
  ['permissions', 'permission_codes', 'user_permissions', 'authorities']
    .some((key) => Object.prototype.hasOwnProperty.call(user || {}, key));

const ROUTE_PERMISSIONS = {
  '/dashboard/owner': ['sales.view', 'inventory.view', 'reports.finance', 'payments.view'],
  '/dashboard/owner/sales': ['sales.view'],
  '/dashboard/owner/inventory': ['inventory.view', 'medicine.add', 'medicine.import'],
  '/dashboard/owner/stock-management': ['inventory.receive', 'inventory.adjust', 'inventory.transfer', 'inventory.view_movements'],
  '/dashboard/owner/reports': ['reports.inventory', 'reports.expiry', 'reports.finance'],
  '/dashboard/owner/invoices': ['payments.view'],
  '/dashboard/owner/retail-requests': ['orders.view'],
  '/dashboard/owner/expenses': ['reports.finance'],
  '/dashboard/owner/expiry': ['reports.expiry'],
  '/dashboard/owner/users': ['users.view'],
  '/dashboard/owner/settings': ['settings.view'],
  '/dashboard/owner/settings/users-roles': ['users.view', 'roles.view', 'permissions.view'],
  '/dashboard/owner/request': ['orders.view'],
  '/dashboard/accountant': ['payments.view'],
  '/dashboard/accountant/sales': ['sales.view'],
  '/dashboard/accountant/reports': ['reports.inventory', 'reports.expiry', 'reports.finance'],
  '/dashboard/accountant/invoices': ['payments.view'],
  '/dashboard/accountant/retail-requests': ['orders.view'],
  '/dashboard/accountant/analytics': ['reports.finance'],
  '/dashboard/accountant/history': ['sales.view', 'inventory.view_movements'],
  '/dashboard/accountant/expenses': ['reports.finance'],
  '/dashboard/accountant/request': ['orders.view'],
  '/dashboard/cashier': ['sales.view'],
  '/dashboard/cashier/new-sale': ['sales.create'],
  '/dashboard/cashier/sales': ['sales.view'],
  '/dashboard/cashier/history': ['sales.view'],
  '/dashboard/cashier/inventory': ['inventory.view'],
  '/dashboard/storekeeper': ['inventory.view', 'reports.expiry', 'orders.view', 'sales.view'],
  '/dashboard/storekeeper/inventory': ['inventory.view', 'medicine.add', 'medicine.import'],
  '/dashboard/storekeeper/stock-management': ['inventory.receive', 'inventory.adjust', 'inventory.transfer', 'inventory.view_movements'],
  '/dashboard/storekeeper/request': ['sales.view'],
  '/dashboard/storekeeper/stock-requests': ['orders.view'],
  '/dashboard/storekeeper/retail-requests': ['orders.view'],
  '/dashboard/storekeeper/expiry': ['reports.expiry'],
  '/dashboard/pharmacist': ['sales.view', 'inventory.view', 'orders.view', 'payments.view'],
  '/dashboard/pharmacist/history': ['sales.view'],
  '/dashboard/pharmacist/partial': ['payments.view'],
  '/dashboard/pharmacist/invoices': ['payments.view'],
  '/dashboard/pharmacist/retail-requests': ['orders.view'],
  '/dashboard/pharmacist/expiry': ['reports.expiry'],
  '/dashboard/pharmacist/request': ['orders.view'],
  '/dashboard/retail': ['inventory.view', 'sales.view', 'orders.view'],
  '/dashboard/retail/medicines': ['medicine.view'],
  '/dashboard/retail/sales': ['sales.view'],
  '/dashboard/retail/expiring': ['inventory.view', 'reports.expiry'],
  '/dashboard/retail/low-stock': ['inventory.view'],
  '/dashboard/retail/stock-requests': ['orders.view'],
  '/dashboard/retail/expenses': ['reports.finance'],
  '/dashboard/retail/reports': ['reports.inventory', 'reports.expiry', 'reports.finance'],
  '/dashboard/retail/insurance': ['sales.view'],
};

export const getRoutePermissions = (path) => ROUTE_PERMISSIONS[path];

export const isOwnerPermissionPreview = (user) =>
  import.meta.env.DEV &&
  String(user?.role || user?.user_role || '').toUpperCase() === 'OWNER';

// UX only: every protected operation must still be authorized by the backend.
export const hasPermission = (user, permission) => {
  const granted = permissionValues(user);
  const isOwner = String(user?.role || user?.user_role || '').toUpperCase() === 'OWNER';
  if (granted.includes('*') || granted.includes(permission)) return true;
  return isOwner && !hasExplicitPermissions(user);
};

export const hasAnyPermission = (user, permissions = []) =>
  permissions.some((permission) => hasPermission(user, permission));
