import { Navigate } from "react-router";
import { useUserState } from "../hooks/api/useTenants";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { featureFlags } from "../lib/config/feature-flags";
import { useAuth } from "../contexts/AuthContext";
import { ONBOARDING_STEP_CONFIGS } from "../types/onboarding";

// Helper function to map step keys to routes
function getStepRoute(stepKey: string): string {
  const stepConfig = ONBOARDING_STEP_CONFIGS.find(config => config.key === stepKey);
  return stepConfig?.route || '/onboarding/company-setup';
}

export default function RedirectToDashboard() {
  const { isAuthenticated } = useAuth();
  
  // Temporarily disable user state routing to prevent infinite loops
  if (!featureFlags.enableUserStateRouting) {
    return <Navigate to="/dashboard" replace />;
  }

  // Only call useUserState when authenticated
  const { data: userState, isLoading, error } = useUserState(isAuthenticated);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    // If we can't determine user state, default to dashboard
    return <Navigate to="/dashboard" replace />;
  }

  // Route based on user state
  switch (userState?.status) {
    case 'needs_tenant':
      return <Navigate to="/onboarding/company-setup" replace />;
    case 'has_invitations':
      return <Navigate to="/invitations" replace />;
    case 'has_tenants_needs_onboarding':
      // Route to the current step based on tenant onboarding data
      if (userState.tenant_onboarding?.current_step) {
        const stepRoute = getStepRoute(userState.tenant_onboarding.current_step);
        return <Navigate to={stepRoute} replace />;
      } else {
        return <Navigate to="/onboarding/company-setup" replace />;
      }
    case 'has_tenants':
      return <Navigate to="/dashboard" replace />;
    case 'user_not_found':
      return <Navigate to="/error" replace />;
    case 'error':
      return <Navigate to="/error" replace />;
    default:
      return <Navigate to="/dashboard" replace />;
  }
} 