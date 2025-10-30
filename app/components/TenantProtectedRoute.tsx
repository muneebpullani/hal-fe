import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import { useUserState } from '../hooks/api/useTenants';
import { LoadingSpinner } from './LoadingSpinner';

interface TenantProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  allowedStates?: string[];
}

export function TenantProtectedRoute({ 
  children, 
  fallback, 
  allowedStates = ['has_tenants', 'has_tenants_needs_onboarding'] 
}: TenantProtectedRouteProps) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: userState, isLoading: userStateLoading, error } = useUserState(isAuthenticated && !authLoading);
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
      return;
    }

    if (userState && !userStateLoading) {
      // If user has no tenant, redirect to tenant creation
      if (userState.status === 'needs_tenant') {
        console.log('🔄 TenantProtectedRoute: User needs tenant, redirecting to company setup');
        navigate('/onboarding/company-setup', { replace: true });
        return;
      }

      // If user state is not in allowed states, redirect appropriately
      if (allowedStates && !allowedStates.includes(userState.status)) {
        console.log('🔄 TenantProtectedRoute: User state', userState.status, 'not allowed, redirecting');
        switch (userState.status) {
          case 'has_invitations':
            navigate('/invitations', { replace: true });
            break;
          case 'user_not_found':
          case 'error':
            navigate('/error', { replace: true });
            break;
          default:
            navigate('/onboarding/company-setup', { replace: true });
        }
      }
    }
  }, [isAuthenticated, authLoading, userState, userStateLoading, allowedStates, navigate]);

  if (authLoading || userStateLoading) {
    return fallback || (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-2xl">⚠️</span>
          </div>
          <div className="space-y-2 mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Error Loading User State</h2>
            <p className="text-gray-600">
              We couldn't load your user information. Please try refreshing the page.
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="w-full px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  // If user state is not in allowed states, don't render children
  if (userState && allowedStates && !allowedStates.includes(userState.status)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return <>{children}</>;
}







