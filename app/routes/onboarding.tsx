import { OnboardingFlow } from '../components/tenant';
import { UserStateRouter } from '../components/routing';
import { ProtectedRoute } from '../components/ProtectedRoute';

export default function OnboardingRoute() {
  return (
    <ProtectedRoute>
      <UserStateRouter allowedStates={['needs_tenant', 'needs_onboarding']}>
        <OnboardingFlow />
      </UserStateRouter>
    </ProtectedRoute>
  );
}
