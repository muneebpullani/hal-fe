// Role definitions
export type UserRole = 'super_admin' | 'admin' | 'manager' | 'agent' | 'viewer' | 'owner';

// Permission definitions
export type Permission = 
  | 'users:read'
  | 'users:write'
  | 'users:delete'
  | 'tenants:read'
  | 'tenants:write'
  | 'tenants:delete'
  | 'chats:read'
  | 'chats:write'
  | 'chats:delete'
  | 'platforms:read'
  | 'platforms:write'
  | 'platforms:delete'
  | 'ai:read'
  | 'ai:write'
  | 'ai:delete'
  | 'analytics:read'
  | 'billing:read'
  | 'billing:write'
  | 'settings:read'
  | 'settings:write';

// Role to permissions mapping
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [
    'users:read', 'users:write', 'users:delete',
    'tenants:read', 'tenants:write', 'tenants:delete',
    'chats:read', 'chats:write', 'chats:delete',
    'platforms:read', 'platforms:write', 'platforms:delete',
    'ai:read', 'ai:write', 'ai:delete',
    'analytics:read',
    'billing:read', 'billing:write',
    'settings:read', 'settings:write',
  ],
  admin: [
    'users:read', 'users:write',
    'tenants:read',
    'chats:read', 'chats:write', 'chats:delete',
    'platforms:read', 'platforms:write',
    'ai:read', 'ai:write',
    'analytics:read',
    'billing:read',
    'settings:read', 'settings:write',
  ],
  owner: [
    'users:read', 'users:write',
    'tenants:read',
    'chats:read', 'chats:write', 'chats:delete',
    'platforms:read', 'platforms:write',
    'ai:read', 'ai:write',
    'analytics:read',
    'billing:read', 'billing:write',
    'settings:read', 'settings:write',
  ],
  manager: [
    'users:read',
    'tenants:read',
    'chats:read', 'chats:write',
    'platforms:read', 'platforms:write',
    'ai:read', 'ai:write',
    'analytics:read',
    'settings:read',
  ],
  agent: [
    'chats:read', 'chats:write',
    'platforms:read',
    'ai:read',
    'analytics:read',
  ],
  viewer: [
    'chats:read',
    'platforms:read',
    'analytics:read',
  ],
};

// Role hierarchy (higher roles inherit permissions from lower roles)
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  super_admin: 6,
  admin: 5,
  owner: 4,
  manager: 3,
  agent: 2,
  viewer: 1,
};

// Utility functions
export function hasPermission(userRole: UserRole, permission: Permission, backendPermissions?: string[]): boolean {
  // Check for wildcard permission first
  if (backendPermissions && backendPermissions.includes('*')) {
    return true;
  }
  
  const rolePermissions = ROLE_PERMISSIONS[userRole] || [];
  return rolePermissions.includes(permission);
}

export function hasAnyPermission(userRole: UserRole, permissions: Permission[], backendPermissions?: string[]): boolean {
  // Check for wildcard permission first
  if (backendPermissions && backendPermissions.includes('*')) {
    return true;
  }
  
  return permissions.some(permission => hasPermission(userRole, permission, backendPermissions));
}

export function hasAllPermissions(userRole: UserRole, permissions: Permission[], backendPermissions?: string[]): boolean {
  // Check for wildcard permission first
  if (backendPermissions && backendPermissions.includes('*')) {
    return true;
  }
  
  return permissions.every(permission => hasPermission(userRole, permission, backendPermissions));
}

export function canAccessRole(userRole: UserRole, targetRole: UserRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[targetRole];
}

export function getRoleDisplayName(role: UserRole): string {
  const displayNames: Record<UserRole, string> = {
    super_admin: 'Super Admin',
    admin: 'Admin',
    owner: 'Owner',
    manager: 'Manager',
    agent: 'Agent',
    viewer: 'Viewer',
  };
  return displayNames[role] || role;
}

export function getRoleDescription(role: UserRole): string {
  const descriptions: Record<UserRole, string> = {
    super_admin: 'Full system access across all tenants',
    admin: 'Full access within assigned tenant',
    owner: 'Full access within owned tenant',
    manager: 'Manage teams and moderate content',
    agent: 'Handle customer interactions',
    viewer: 'Read-only access to assigned areas',
  };
  return descriptions[role] || '';
} 