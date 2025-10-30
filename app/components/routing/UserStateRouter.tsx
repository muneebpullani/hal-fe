import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { useUserState } from '../../hooks/api/useTenants';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSpinner } from '../LoadingSpinner';
import { ONBOARDING_STEP_CONFIGS } from '../../types/onboarding';

// Helper function to map step keys to routes
function getStepRoute(stepKey: string): string {
  const stepConfig = ONBOARDING_STEP_CONFIGS.find(config => config.key === stepKey);
  return stepConfig?.route || '/onboarding/company-setup';
}

interface UserStateRouterProps {
  children: React.ReactNode;
  allowedStates?: string[];
}

export function UserStateRouter({ children, allowedStates }: UserStateRouterProps) {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: userState, isLoading, error } = useUserState(isAuthenticated && !authLoading);
  const hasRedirected = useRef(false);

  useEffect(() => {
    if (userState && allowedStates) {
      const currentState = userState.status;
      
      // If current state is not in allowed states, redirect appropriately
      if (!allowedStates.includes(currentState)) {
        console.log('🔄 UserStateRouter: Current state', currentState, 'not in allowed states', allowedStates);
        switch (currentState) {
          case 'needs_tenant':
            // MANDATORY: User must create a tenant
            console.log('🔄 UserStateRouter: User needs tenant, redirecting to company setup');
            navigate('/onboarding/company-setup', { replace: true });
            break;
          case 'has_invitations':
            navigate('/invitations', { replace: true });
            break;
          case 'has_tenants_needs_onboarding':
            // User has tenant but needs to complete onboarding
            // PAUSE ONBOARDING: Route directly to dashboard instead of continuing onboarding
            console.log('🔄 UserStateRouter: User has tenant but onboarding paused, redirecting to dashboard');
            navigate('/dashboard', { replace: true });
            break;
          case 'has_tenants':
            // User has tenant and onboarding is complete
            console.log('🔄 UserStateRouter: User has tenant and onboarding complete, redirecting to dashboard');
            navigate('/dashboard', { replace: true });
            break;
          case 'user_not_found':
            navigate('/error', { replace: true });
            break;
          case 'error':
            navigate('/error', { replace: true });
            break;
          default:
            // Default case - ensure tenant exists
            console.log('🔄 UserStateRouter: Unknown state, defaulting to company setup to ensure tenant exists');
            navigate('/onboarding/company-setup', { replace: true });
        }
      }
    }
  }, [userState, allowedStates, navigate]);

  // Handle unauthenticated user redirect
  useEffect(() => {
    if (!isAuthenticated && !authLoading && !hasRedirected.current) {
      hasRedirected.current = true;
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // If user is not authenticated, show loading while redirect happens in useEffect
  if (!isAuthenticated && !authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    if (import.meta.env.DEV) {
      console.warn('⚠️ Error loading user state:', error);
    }
    
    // Check if it's a network error
    const isNetworkError = error.message?.includes('Network Error') || 
                          error.message?.includes('Unable to connect to server');
    
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-2xl">⚠️</span>
          </div>
          <div className="space-y-2 mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {isNetworkError ? 'Connection Error' : 'Error Loading User State'}
            </h2>
            <p className="text-gray-600">
              {isNetworkError 
                ? 'Unable to connect to the server. Please check your connection and try again.'
                : 'We couldn\'t load your user information. Please try refreshing the page.'
              }
            </p>
          </div>
          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800"
            >
              Refresh Page
            </button>
            {isNetworkError && (
              <p className="text-sm text-gray-500">
                Make sure the backend server is running on port 8000
              </p>
            )}
          </div>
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
