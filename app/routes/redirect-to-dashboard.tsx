import { Navigate } from "react-router";
import { useUserState } from "../hooks/api/useTenants";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { featureFlags } from "../lib/config/feature-flags";
import { useAuth } from "../contexts/AuthContext";
import { ONBOARDING_STEP_CONFIGS } from "../types/onboarding";
import { useEffect, useState } from "react";

// Helper function to map step keys to routes
function getStepRoute(stepKey: string): string {
  const stepConfig = ONBOARDING_STEP_CONFIGS.find(config => config.key === stepKey);
  return stepConfig?.route || '/onboarding/company-setup';
}

export default function RedirectToDashboard() {
  const { isAuthenticated } = useAuth();
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 3;
  
  // If routing is disabled, still compute the destination based on minimal state
  if (!featureFlags.enableUserStateRouting) {
    return <Navigate to="/dashboard" replace />;
  }

  // Only call useUserState when authenticated
  const { data: userState, isLoading, error, refetch } = useUserState(isAuthenticated);

  // Retry mechanism for user state refresh
  useEffect(() => {
    if (userState?.status === 'needs_tenant' && retryCount < maxRetries) {
      console.log(`🔄 Retrying user state fetch (attempt ${retryCount + 1}/${maxRetries})`);
      const timer = setTimeout(() => {
        refetch();
        setRetryCount(prev => prev + 1);
      }, 1000 * (retryCount + 1)); // Exponential backoff
      
      return () => clearTimeout(timer);
    }
  }, [userState?.status, retryCount, refetch]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    // If we can't determine user state, default to dashboard
    console.log('🔄 Error fetching user state, defaulting to dashboard');
    return <Navigate to="/dashboard" replace />;
  }

  // Route based on user state - ALWAYS ensure tenant exists
  switch (userState?.status) {
    case 'needs_tenant':
      // User must create a tenant - this is mandatory
      console.log('🔄 User needs tenant, redirecting to company setup');
      return <Navigate to="/onboarding/company-setup" replace />;
    case 'has_invitations':
      return <Navigate to="/invitations" replace />;
    case 'has_tenants_needs_onboarding':
      // User has tenant but needs to complete onboarding
      // PAUSE ONBOARDING: Route directly to dashboard instead of continuing onboarding
      console.log('🔄 User has tenant but onboarding paused, redirecting to dashboard');
      return <Navigate to="/dashboard" replace />;
    case 'has_tenants':
      // User has tenant and onboarding is complete
      console.log('🔄 User has tenant and onboarding complete, redirecting to dashboard');
      return <Navigate to="/dashboard" replace />;
    case 'user_not_found':
      return <Navigate to="/error" replace />;
    case 'error':
      return <Navigate to="/error" replace />;
    default:
      // Default case - if we can't determine state, ensure tenant exists
      console.log('🔄 Unknown user state, defaulting to company setup to ensure tenant exists');
      return <Navigate to="/onboarding/company-setup" replace />;
  }
} 