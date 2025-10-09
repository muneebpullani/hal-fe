import { type ReactNode } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTenant } from '../../contexts/tenant/TenantProvider';
import { useUserState } from '../../hooks/api/useTenants';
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
  const { user, isAuthenticated } = useAuth();
  const { currentTenant } = useTenant();
  const { data: userState } = useUserState();
  
  // Check for wildcard permissions first, even if user is null
  if (userState?.permissions?.includes('*')) {
    console.log('🔍 RequirePermission: Wildcard permission granted for', permission);
    return <>{children}</>;
  }
  
  if (!user) {
    console.log('🔍 RequirePermission: No user, denying access to', permission);
    return fallback || null;
  }

  // Use same role logic as RoleBasedNavigation
  const effectiveRole = currentTenant && 'role' in currentTenant && currentTenant.role 
    ? currentTenant.role as any
    : user.tenantRole || user.role;
  
  const hasAccess = hasPermission(effectiveRole, permission, userState?.permissions);
  
  console.log('🔍 RequirePermission:', {
    permission,
    effectiveRole,
    hasAccess,
    userRole: user.role,
    userTenantRole: user.tenantRole,
    currentTenantRole: currentTenant?.role,
    backendPermissions: userState?.permissions,
    userStateLoading: !userState
  });

  if (!hasAccess) {
    return fallback || null;
  }

  return <>{children}</>;
}

export function RequireAnyPermission({ children, permissions, fallback }: RequireAnyPermissionProps) {
  const { user, isAuthenticated } = useAuth();
  const { currentTenant } = useTenant();
  const { data: userState } = useUserState();
  
  // Check for wildcard permissions first, even if user is null
  if (userState?.permissions?.includes('*')) {
    console.log('🔍 RequireAnyPermission: Wildcard permission granted for', permissions);
    return <>{children}</>;
  }
  
  if (!user) {
    console.log('🔍 RequireAnyPermission: No user, denying access to', permissions);
    return fallback || null;
  }

  // Use same role logic as RoleBasedNavigation
  const effectiveRole = currentTenant && 'role' in currentTenant && currentTenant.role 
    ? currentTenant.role as any
    : user.tenantRole || user.role;
  
  const hasAccess = hasAnyPermission(effectiveRole, permissions, userState?.permissions);
  
  console.log('🔍 RequireAnyPermission:', {
    permissions,
    effectiveRole,
    hasAccess,
    userRole: user.role,
    userTenantRole: user.tenantRole,
    currentTenantRole: currentTenant?.role,
    backendPermissions: userState?.permissions,
    userStateLoading: !userState
  });

  if (!hasAccess) {
    return fallback || null;
  }

  return <>{children}</>;
}

export function RequireAllPermissions({ children, permissions, fallback }: RequireAllPermissionsProps) {
  const { user, isAuthenticated } = useAuth();
  const { data: userState } = useUserState();
  
  // Check for wildcard permissions first, even if user is null
  if (userState?.permissions?.includes('*')) {
    console.log('🔍 RequireAllPermissions: Wildcard permission granted for', permissions);
    return <>{children}</>;
  }
  
  if (!user) {
    return fallback || null;
  }

  const effectiveRole = user.tenantRole || user.role;
  const hasAccess = hasAllPermissions(effectiveRole, permissions, userState?.permissions);

  if (!hasAccess) {
    return fallback || null;
  }

  return <>{children}</>;
} 