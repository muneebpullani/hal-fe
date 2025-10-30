import { createContext, useContext, useEffect, useState, useMemo, type ReactNode } from 'react';
import { useUserState } from '../../hooks/api/useTenants';
import { useAuth } from '../AuthContext';
import type { Tenant } from '../../types/tenant';


interface TenantContextType {
  currentTenant: Tenant | null;
  availableTenants: Tenant[];
  setCurrentTenant: (tenant: Tenant | null) => void;
  switchTenant: (tenantId: string) => void;
  isLoading: boolean;
  error: Error | null;
}

const TenantContext = createContext<TenantContextType | null>(null);

export function useTenant() {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
}

interface TenantProviderProps {
  children: ReactNode;
}

export function TenantProvider({ children }: TenantProviderProps) {
  // Optional Auth hook - may not be available on login/signup routes
  const useOptionalAuth = () => {
    try {
      const { useAuth } = require('../AuthContext');
      return useAuth();
    } catch {
      return { isAuthenticated: false, isLoading: false };
    }
  };

  const { isAuthenticated } = useOptionalAuth();
  const [currentTenant, setCurrentTenant] = useState<Tenant | null>(null);
  
  // Only call userState hook when authenticated - this includes tenant data
  const { data: userState, isLoading, error } = useUserState(isAuthenticated);

  // Clean up old global tenant storage on mount to prevent cross-user contamination
  useEffect(() => {
    // Remove old global tenant storage to prevent cross-user contamination
    localStorage.removeItem('current_tenant_id');
  }, []);

  // Get tenants from userState instead of separate API call - memoized to prevent infinite re-renders
  const tenants = useMemo(() => {
    return userState?.available_tenants?.map(tenant => ({
      tenant_id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      role: tenant.role,
      tier: 'free' as const, // Default value, should come from backend
      status: 'active' as const, // Default value, should come from backend
      enabled_platforms: [], // Default value, should come from backend
      created_at: Date.now(), // Default value, should come from backend
      updated_at: Date.now(), // Default value, should come from backend
    })) || [];
  }, [userState?.available_tenants]);



  // Set current tenant based on user state
  useEffect(() => {
    // Only process tenant data when authenticated
    if (!isAuthenticated) {
      setCurrentTenant(null);
      return;
    }

    if (userState?.current_tenant) {
      // Map UserState current_tenant to Tenant interface
      const tenant: Tenant = {
        tenant_id: userState.current_tenant.id,
        name: userState.current_tenant.name,
        slug: userState.current_tenant.slug,
        role: userState.current_tenant.role,
        tier: 'free', // Default value, should come from backend
        status: 'active', // Default value, should come from backend
        enabled_platforms: [], // Default value, should come from backend
        created_at: Date.now(), // Default value, should come from backend
        updated_at: Date.now(), // Default value, should come from backend
      };
      // Only update if the tenant is actually different
      setCurrentTenant(prevTenant => {
        if (prevTenant?.tenant_id === tenant.tenant_id && 
            prevTenant?.name === tenant.name && 
            prevTenant?.slug === tenant.slug && 
            prevTenant?.role === tenant.role) {
          return prevTenant; // No change needed
        }
        return tenant;
      });
    } else if (tenants && tenants.length > 0) {
      // If no current tenant is set but user has tenants, use the first one
      setCurrentTenant(prevTenant => {
        if (prevTenant?.tenant_id === tenants[0].tenant_id) {
          return prevTenant; // No change needed
        }
        return tenants[0];
      });
    } else {
      setCurrentTenant(null);
    }
  }, [isAuthenticated, userState, tenants]);

  // Store current tenant in localStorage for persistence (user-specific)
  useEffect(() => {
    if (currentTenant && userState?.user_id) {
      // Store tenant ID with user ID to make it user-specific
      localStorage.setItem(`current_tenant_id_${userState.user_id}`, currentTenant.tenant_id);
    } else if (userState?.user_id) {
      // Remove tenant ID for this user
      localStorage.removeItem(`current_tenant_id_${userState.user_id}`);
    }
  }, [currentTenant, userState?.user_id]);

  const switchTenant = (tenantId: string) => {
    const tenant = tenants.find(t => t.tenant_id === tenantId);
    if (tenant) {
      setCurrentTenant(tenant);
    }
  };

  const value: TenantContextType = {
    currentTenant,
    availableTenants: tenants,
    setCurrentTenant,
    switchTenant,
    isLoading,
    error,
  };

  return (
    <TenantContext.Provider value={value}>
      {children}
    </TenantContext.Provider>
  );
}