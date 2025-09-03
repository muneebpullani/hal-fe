import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useUserState } from '../../hooks/api/useTenants';
import { useAuth } from '../AuthContext';
import type { Tenant } from '../../types/tenant';


interface TenantContextType {
  currentTenant: Tenant | null;
  availableTenants: Tenant[];
  setCurrentTenant: (tenant: Tenant | null) => void;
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
  const { isAuthenticated } = useAuth();
  const [currentTenant, setCurrentTenant] = useState<Tenant | null>(null);
  
  // Only call userState hook when authenticated - this includes tenant data
  const { data: userState, isLoading, error } = useUserState(isAuthenticated);

  // Get tenants from userState instead of separate API call
  const tenants = userState?.available_tenants || [];



  // Set current tenant based on user state
  useEffect(() => {
    if (userState?.current_tenant) {
      setCurrentTenant(userState.current_tenant);
    } else if (tenants && tenants.length > 0) {
      // If no current tenant is set but user has tenants, use the first one
      setCurrentTenant(tenants[0]);
    } else {
      setCurrentTenant(null);
    }
  }, [userState, tenants]);

  // Store current tenant in localStorage for persistence
  useEffect(() => {
    if (currentTenant) {
      localStorage.setItem('current_tenant_id', currentTenant.tenant_id);
    } else {
      localStorage.removeItem('current_tenant_id');
    }
  }, [currentTenant]);

  const value: TenantContextType = {
    currentTenant,
    availableTenants: tenants,
    setCurrentTenant,
    isLoading,
    error,
  };

  return (
    <TenantContext.Provider value={value}>
      {children}
    </TenantContext.Provider>
  );
}