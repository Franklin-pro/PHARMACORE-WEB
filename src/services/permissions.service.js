import api from './api';

const PERMISSION_GROUPS = [
  {
    name: 'Medicine',
    permissions: [
      { code: 'medicine.view', label: 'View medicine' },
      { code: 'medicine.add', label: 'Add medicine' },
      { code: 'medicine.edit', label: 'Edit medicine' },
      { code: 'medicine.delete', label: 'Delete medicine' },
      { code: 'medicine.import', label: 'Import medicine' },
    ],
  },
  {
    name: 'Inventory',
    permissions: [
      { code: 'inventory.view', label: 'View inventory' },
      { code: 'inventory.view_batches', label: 'View batches' },
      { code: 'inventory.receive', label: 'Receive stock' },
      { code: 'inventory.adjust', label: 'Adjust stock' },
      { code: 'inventory.transfer', label: 'Transfer stock' },
      { code: 'inventory.view_movements', label: 'View stock movements' },
    ],
  },
  {
    name: 'Orders',
    permissions: [
      { code: 'orders.view', label: 'View orders' },
      { code: 'orders.approve', label: 'Approve orders' },
      { code: 'orders.prepare', label: 'Prepare orders' },
      { code: 'orders.deliver', label: 'Deliver orders' },
    ],
  },
  {
    name: 'Payments',
    permissions: [
      { code: 'payments.view', label: 'View payments' },
      { code: 'payments.confirm', label: 'Confirm payments' },
    ],
  },
  {
    name: 'Sales',
    permissions: [
      { code: 'sales.view', label: 'View sales' },
      { code: 'sales.create', label: 'Create sales' },
      { code: 'sales.refund', label: 'Process refunds' },
    ],
  },
  {
    name: 'Reports',
    permissions: [
      { code: 'reports.inventory', label: 'Inventory reports' },
      { code: 'reports.expiry', label: 'Expiry reports' },
      { code: 'reports.finance', label: 'Finance reports' },
    ],
  },
  {
    name: 'Users',
    permissions: [
      { code: 'users.view', label: 'View users' },
      { code: 'users.create', label: 'Create users' },
      { code: 'users.edit', label: 'Edit users' },
      { code: 'users.assign_role', label: 'Assign roles' },
      { code: 'users.manage_permissions', label: 'Manage user permissions' },
    ],
  },
  {
    name: 'Settings',
    permissions: [
      { code: 'settings.view', label: 'View settings' },
      { code: 'settings.manage', label: 'Manage settings' },
      { code: 'roles.view', label: 'View roles' },
      { code: 'roles.manage', label: 'Manage roles' },
      { code: 'permissions.view', label: 'View permissions' },
    ],
  },
];

const unwrapList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

// Turn API errors into Error objects whose message is the backend's explanation.
const request = async (call) => {
  try {
    const response = await call();
    return response.data;
  } catch (error) {
    const data = error.response?.data;
    const message = data?.detail || data?.message || data?.error || error.message;
    throw new Error(message || 'Request failed.');
  }
};

export const permissionsService = {
  async getUsers() {
    return unwrapList(await request(() => api.get('/access/users/')));
  },

  async getRoles() {
    return unwrapList(await request(() => api.get('/access/roles/')));
  },

  async getPermissions() {
    const groups = unwrapList(await request(() => api.get('/access/permissions/')));
    return groups.length ? groups : PERMISSION_GROUPS;
  },

  async getUserPermissions(userId) {
    const data = await request(() => api.get(`/access/users/${userId}/permissions/`));
    return Array.isArray(data) ? data : data?.permissions || [];
  },

  async updateUser(userId, userData) {
    return request(() => api.patch(`/access/users/${userId}/`, userData));
  },

  async updateUserPermissions(userId, permissionCodes) {
    return request(() => api.put(`/access/users/${userId}/permissions/`, {
      permissions: [...new Set(permissionCodes)],
    }));
  },

  async assignRole(userId, roleName) {
    return request(() => api.post(`/access/users/${userId}/role/`, { role: roleName }));
  },

  async createRole(roleData) {
    return request(() => api.post('/access/roles/', {
      name: roleData.name,
      description: roleData.description,
      permissions: [...new Set(roleData.permissions || [])],
      ...(roleData.baseRole ? { baseRole: roleData.baseRole } : {}),
    }));
  },

  async updateRole(roleId, roleData) {
    return request(() => api.patch(`/access/roles/${roleId}/`, {
      name: roleData.name,
      description: roleData.description,
      permissions: [...new Set(roleData.permissions || [])],
    }));
  },
};

export const permissionGroups = PERMISSION_GROUPS;

export const permissionDependencies = {
  'inventory.adjust': ['inventory.view'],
  'inventory.receive': ['inventory.view'],
  'inventory.transfer': ['inventory.view'],
  'orders.approve': ['orders.view'],
  'orders.prepare': ['orders.view'],
  'orders.deliver': ['orders.view'],
  'payments.confirm': ['payments.view'],
};

export const updatePermissionSelection = (currentCodes, code, checked) => {
  const selected = new Set(currentCodes);

  if (checked) {
    selected.add(code);
    (permissionDependencies[code] || []).forEach((dependency) => selected.add(dependency));
  } else {
    selected.delete(code);
    Object.entries(permissionDependencies).forEach(([dependent, dependencies]) => {
      if (dependencies.includes(code)) selected.delete(dependent);
    });
  }

  return [...selected];
};
