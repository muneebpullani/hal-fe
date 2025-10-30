import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useUserState } from './api/useTenants';
import { useAuth } from '../contexts/AuthContext';
import { useOnboardingFlow } from './api/useOnboarding';

/**
 * Hook to redirect users who don't have proper tenant context to onboarding
 * This prevents users with tenant_id: null or no permissions from accessing protected pages
 */
export function useTenantRedirect() {
  const navigate = useNavigate();
  const { data: userState } = useUserState();
  const { user } = useAuth();
  
  // Trigger onboarding flow when user hasn't finished onboarding
  const { data: onboardingFlow } = useOnboardingFlow(
    user ? user.is_onboarding_finished === false : false
  );

  useEffect(() => {
    // Check JWT token directly for tenant_id: null or no permissions
    const token = localStorage.getItem('auth_token');
    if (token) {
      try {
        // Decode JWT token (without verification since we just need to read the payload)
        const payload = JSON.parse(atob(token.split('.')[1]));
        
        if (!payload.tenant_id || !payload.permissions || payload.permissions.length === 0) {
          console.log('🔄 Redirecting user to onboarding - JWT token has no tenant:', {
            tenant_id: payload.tenant_id,
            permissions: payload.permissions
          });
          navigate('/onboarding/company-setup', { replace: true });
          return;
        }
      } catch (error) {
        console.warn('Failed to decode JWT token:', error);
      }
    }
    
    // Check if user has completed onboarding
    if (user && user.is_onboarding_finished === false) {
      console.log('🔄 User onboarding not finished, redirecting to onboarding flow');
      navigate('/onboarding/company-setup', { replace: true });
      return;
    }
    
    // Also check userState if available
    if (userState) {
      const hasNoTenant = !userState.current_tenant || 
                          userState.current_tenant.id === 'default' ||
                          userState.current_tenant.slug === 'default';
      const hasNoPermissions = !userState.permissions || userState.permissions.length === 0;
      
      if (hasNoTenant || hasNoPermissions || userState.status === 'needs_tenant') {
        console.log('🔄 Redirecting user to onboarding - user state issue:', {
          status: userState.status,
          current_tenant: userState.current_tenant,
          permissions: userState.permissions
        });
        navigate('/onboarding/company-setup', { replace: true });
        return;
      }
    }
  }, [userState, user, navigate, onboardingFlow]);
}
