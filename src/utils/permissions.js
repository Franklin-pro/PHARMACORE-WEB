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

export const isOwnerPermissionPreview = (user) =>
  import.meta.env.DEV &&
  String(user?.role || user?.user_role || '').toUpperCase() === 'OWNER';

// UX only: every protected operation must still be authorized by the backend.
export const hasPermission = (user, permission) => {
  const granted = permissionValues(user);
  const isOwner = String(user?.role || user?.user_role || '').toUpperCase() === 'OWNER';
  return isOwner ||
    granted.includes('*') ||
    granted.includes(permission);
};

export const hasAnyPermission = (user, permissions = []) =>
  permissions.some((permission) => hasPermission(user, permission));
