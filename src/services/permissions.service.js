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

const ALL_PERMISSION_CODES = PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map(({ code }) => code)
);

const PREDEFINED_ROLES = [
  { id: 'owner', name: 'Owner', description: 'Full pharmacy ownership and administration.', isSystem: true, permissions: [...ALL_PERMISSION_CODES] },
  {
    id: 'pharmacist',
    name: 'Pharmacist',
    description: 'Manages medicines and patient orders.',
    isSystem: true,
    permissions: ['medicine.view', 'medicine.add', 'medicine.edit', 'medicine.import', 'inventory.view', 'inventory.view_batches', 'inventory.receive', 'orders.view', 'orders.approve', 'orders.prepare', 'sales.view', 'reports.inventory', 'reports.expiry'],
  },
  {
    id: 'accountant',
    name: 'Accountant',
    description: 'Manages payments, sales, and financial reports.',
    isSystem: true,
    permissions: ['sales.view', 'payments.view', 'payments.confirm', 'reports.finance', 'reports.inventory'],
  },
  {
    id: 'storekeeper',
    name: 'Storekeeper',
    description: 'Manages inventory and stock movements.',
    isSystem: true,
    permissions: ['medicine.view', 'inventory.view', 'inventory.view_batches', 'inventory.receive', 'inventory.adjust', 'inventory.transfer', 'reports.inventory', 'reports.expiry'],
  },
  {
    id: 'cashier',
    name: 'Cashier',
    description: 'Processes sales and payments.',
    isSystem: true,
    permissions: ['medicine.view', 'inventory.view', 'sales.view', 'sales.create', 'payments.view'],
  },
  {
    id: 'delivery-staff',
    name: 'Delivery Staff',
    description: 'Prepares and delivers orders.',
    isSystem: true,
    permissions: ['orders.view', 'orders.prepare', 'orders.deliver'],
  },
];

const makePermissions = (...codes) => codes;

let users = [
  {
    id: 'user-john-doe',
    name: 'John Doe',
    email: 'john.doe@pharmalinkr.test',
    phone: '+250 788 000 101',
    role: 'Pharmacist',
    status: 'Active',
    permissions: makePermissions(
      'medicine.view', 'medicine.add', 'medicine.edit', 'medicine.import',
      'inventory.view', 'inventory.view_batches', 'inventory.receive', 'inventory.adjust',
      'orders.view', 'reports.inventory', 'reports.expiry'
    ),
  },
  {
    id: 'user-marie-kamanzi',
    name: 'Marie Kamanzi',
    email: 'marie.kamanzi@pharmalinkr.test',
    phone: '+250 788 000 102',
    role: 'Accountant',
    status: 'Active',
    permissions: makePermissions('sales.view', 'payments.view', 'payments.confirm', 'reports.finance'),
  },
  {
    id: 'user-paul-nshimiyimana',
    name: 'Paul Nshimiyimana',
    email: '',
    phone: '+250 788 000 103',
    role: 'Storekeeper',
    status: 'Inactive',
    permissions: makePermissions('inventory.view', 'inventory.view_batches', 'inventory.receive'),
  },
];

let roles = PREDEFINED_ROLES.map((role) => ({ ...role, permissions: [...role.permissions] }));

const clone = (value) => JSON.parse(JSON.stringify(value));

const normalizeRoleName = (name) => roles.find((role) => role.name === name)?.name || name;

export const permissionsService = {
  async getUsers() {
    return clone(users);
  },

  async getRoles() {
    return clone(roles);
  },

  async getPermissions() {
    return clone(PERMISSION_GROUPS);
  },

  async getUserPermissions(userId) {
    const user = users.find((item) => item.id === userId);
    if (!user) throw new Error('User not found.');
    return clone(user.permissions);
  },

  async updateUser(userId, userData) {
    const user = users.find((item) => item.id === userId);
    if (!user) throw new Error('User not found.');
    Object.assign(user, userData);
    return clone(user);
  },

  async updateUserPermissions(userId, permissionCodes) {
    const user = users.find((item) => item.id === userId);
    if (!user) throw new Error('User not found.');
    user.permissions = [...new Set(permissionCodes)];
    return clone(user);
  },

  async assignRole(userId, roleName) {
    const user = users.find((item) => item.id === userId);
    const role = roles.find((item) => item.name === roleName);
    if (!user) throw new Error('User not found.');
    if (!role) throw new Error('Role not found.');
    user.role = normalizeRoleName(roleName);
    user.permissions = [...role.permissions];
    return clone(user);
  },

  async createRole(roleData) {
    const role = {
      id: `custom-${Date.now()}`,
      ...roleData,
      isSystem: false,
      permissions: [...new Set(roleData.permissions || [])],
    };
    roles = [...roles, role];
    return clone(role);
  },

  async updateRole(roleId, roleData) {
    const role = roles.find((item) => item.id === roleId);
    if (!role) throw new Error('Role not found.');
    if (role.id === 'owner') throw new Error('The Owner role cannot be customized.');
    Object.assign(role, roleData, {
      permissions: [...new Set(roleData.permissions || role.permissions)],
    });
    users = users.map((user) =>
      user.role === role.name ? { ...user, permissions: [...role.permissions] } : user
    );
    return clone(role);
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
