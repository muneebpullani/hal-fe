import { Navigate } from "react-router";
import { useUserState } from "../hooks/api/useTenants";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useAuth } from "../contexts/AuthContext";

export default function RootRoute() {
  const { isAuthenticated } = useAuth();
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
      // User must create a tenant - this is mandatory
      console.log('🔄 Root route: User needs tenant, redirecting to company setup');
      return <Navigate to="/onboarding/company-setup" replace />;
    case 'has_invitations':
      return <Navigate to="/invitations" replace />;
    case 'has_tenants_needs_onboarding':
      // User has tenant but onboarding is paused - route to dashboard
      console.log('🔄 Root route: User has tenant but onboarding paused, redirecting to dashboard');
      return <Navigate to="/dashboard" replace />;
    case 'has_tenants':
      // User has tenant and onboarding is complete
      console.log('🔄 Root route: User has tenant and onboarding complete, redirecting to dashboard');
      return <Navigate to="/dashboard" replace />;
    case 'user_not_found':
      return <Navigate to="/error" replace />;
    case 'error':
      return <Navigate to="/error" replace />;
    default:
      // Default case - if we can't determine state, ensure tenant exists
      console.log('🔄 Root route: Unknown user state, defaulting to company setup to ensure tenant exists');
      return <Navigate to="/onboarding/company-setup" replace />;
  }
}







