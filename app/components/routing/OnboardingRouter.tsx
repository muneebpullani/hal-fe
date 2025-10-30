import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSpinner } from '../LoadingSpinner';

/**
 * Component that handles routing based on onboarding status
 * This runs on every page refresh and redirects users based on is_onboarding_finished field
 */
export function OnboardingRouter({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    // Only run routing logic if user is authenticated and user data is loaded
    if (!isAuthenticated || isLoading || !user) {
      return;
    }

    // Check if user has completed onboarding
    if (user.is_onboarding_finished === false) {
      // User hasn't completed onboarding, redirect to onboarding flow
      const currentPath = location.pathname;
      
      // Don't redirect if already on onboarding pages
      if (!currentPath.startsWith('/onboarding') && currentPath !== '/login' && currentPath !== '/signup') {
        console.log('🔄 User onboarding not finished, redirecting to onboarding flow from:', currentPath);
        navigate('/onboarding/company-setup', { replace: true });
        return;
      }
    } else if (user.is_onboarding_finished === true) {
      // User has completed onboarding, redirect away from onboarding pages
      const currentPath = location.pathname;
      
      if (currentPath.startsWith('/onboarding')) {
        console.log('🔄 User onboarding finished, redirecting to dashboard from:', currentPath);
        navigate('/dashboard', { replace: true });
        return;
      }
    }
  }, [user, isAuthenticated, isLoading, location.pathname, navigate]);

  // Show loading while auth is loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Show loading while user data is being loaded
  if (isAuthenticated && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return <>{children}</>;
}








