import { Navigate } from "react-router";
import { useUserState } from "../hooks/api/useTenants";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { featureFlags } from "../lib/config/feature-flags";
import { useAuth } from "../contexts/AuthContext";

export default function RedirectToDashboard() {
  const { isAuthenticated } = useAuth();
  
  // Temporarily disable user state routing to prevent infinite loops
  if (!featureFlags.enableUserStateRouting) {
    console.log('🔄 User state routing disabled, redirecting to dashboard');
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
    console.warn('⚠️ Error loading user state, defaulting to dashboard:', error);
    // If we can't determine user state, default to dashboard
    return <Navigate to="/dashboard" replace />;
  }

  // Route based on user state
  switch (userState?.status) {
    case 'needs_tenant':
      console.log('🔄 Redirecting to onboarding (needs_tenant)');
      return <Navigate to="/onboarding" replace />;
    case 'has_invitations':
      console.log('🔄 Redirecting to invitations (has_invitations)');
      return <Navigate to="/invitations" replace />;
    case 'needs_onboarding':
      console.log('🔄 Redirecting to onboarding (needs_onboarding)');
      return <Navigate to="/onboarding" replace />;
    case 'has_tenants':
    default:
      console.log('🔄 Redirecting to dashboard (has_tenants or default)');
      return <Navigate to="/dashboard" replace />;
  }
} 