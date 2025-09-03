import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useUserState } from '../../hooks/api/useTenants';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSpinner } from '../LoadingSpinner';

interface UserStateRouterProps {
  children: React.ReactNode;
  allowedStates?: string[];
}

export function UserStateRouter({ children, allowedStates }: UserStateRouterProps) {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: userState, isLoading, error } = useUserState(isAuthenticated && !authLoading);
  
  // Debug logging
  console.log('🔍 UserStateRouter: isAuthenticated:', isAuthenticated);
  console.log('🔍 UserStateRouter: userState:', userState);
  console.log('🔍 UserStateRouter: isLoading:', isLoading);
  console.log('🔍 UserStateRouter: error:', error);

  useEffect(() => {
    if (userState && allowedStates) {
      const currentState = userState.status;
      
      // If current state is not in allowed states, redirect appropriately
      if (!allowedStates.includes(currentState)) {
        console.log(`🔄 UserStateRouter: State '${currentState}' not allowed, redirecting...`);
        
        switch (currentState) {
          case 'needs_tenant':
            console.log('🔄 Redirecting to onboarding (needs_tenant)');
            navigate('/onboarding', { replace: true });
            break;
          case 'has_invitations':
            console.log('🔄 Redirecting to invitations (has_invitations)');
            navigate('/invitations', { replace: true });
            break;
          case 'needs_onboarding':
            console.log('🔄 Redirecting to onboarding (needs_onboarding)');
            navigate('/onboarding', { replace: true });
            break;
          case 'has_tenants':
            console.log('🔄 Redirecting to dashboard (has_tenants)');
            navigate('/dashboard', { replace: true });
            break;
          default:
            console.log('🔄 Redirecting to dashboard (default)');
            navigate('/dashboard', { replace: true });
        }
      }
    }
  }, [userState, allowedStates, navigate]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // If user is not authenticated, redirect to login
  if (!isAuthenticated && !authLoading) {
    console.log('🔄 User not authenticated, redirecting to login');
    navigate('/login', { replace: true });
    return null;
  }

  if (error) {
    console.warn('⚠️ Error loading user state:', error);
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <span className="text-2xl">⚠️</span>
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900">Error Loading User State</h2>
            <p className="text-gray-600">
              We couldn't load your user information. Please try refreshing the page.
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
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
