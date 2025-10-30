import { ProtectedRoute } from '../components/ProtectedRoute';
import { UserStateRouter } from '../components/routing';
import { OnboardingFlowContainer } from '../components/onboarding';

export default function OnboardingRoute() {
  return (
    <ProtectedRoute>
      <UserStateRouter allowedStates={['needs_tenant']}>
        <OnboardingFlowContainer />
      </UserStateRouter>
    </ProtectedRoute>
  );
}
