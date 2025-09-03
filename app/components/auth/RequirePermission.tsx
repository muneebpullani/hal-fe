import { type ReactNode } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import type { Permission } from '../../types/roles';
import { hasPermission, hasAnyPermission, hasAllPermissions } from '../../types/roles';

interface RequirePermissionProps {
  children: ReactNode;
  permission: Permission;
  fallback?: ReactNode;
}

interface RequireAnyPermissionProps {
  children: ReactNode;
  permissions: Permission[];
  fallback?: ReactNode;
}

interface RequireAllPermissionsProps {
  children: ReactNode;
  permissions: Permission[];
  fallback?: ReactNode;
}

export function RequirePermission({ children, permission, fallback }: RequirePermissionProps) {
  const { user } = useAuth();
  
  if (!user) {
    return fallback || null;
  }

  const effectiveRole = user.tenantRole || user.role;
  const hasAccess = hasPermission(effectiveRole, permission);

  if (!hasAccess) {
    return fallback || null;
  }

  return <>{children}</>;
}

export function RequireAnyPermission({ children, permissions, fallback }: RequireAnyPermissionProps) {
  const { user } = useAuth();
  
  if (!user) {
    return fallback || null;
  }

  const effectiveRole = user.tenantRole || user.role;
  const hasAccess = hasAnyPermission(effectiveRole, permissions);

  if (!hasAccess) {
    return fallback || null;
  }

  return <>{children}</>;
}

export function RequireAllPermissions({ children, permissions, fallback }: RequireAllPermissionsProps) {
  const { user } = useAuth();
  
  if (!user) {
    return fallback || null;
  }

  const effectiveRole = user.tenantRole || user.role;
  const hasAccess = hasAllPermissions(effectiveRole, permissions);

  if (!hasAccess) {
    return fallback || null;
  }

  return <>{children}</>;
} 