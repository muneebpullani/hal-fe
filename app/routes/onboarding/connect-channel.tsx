import { ProtectedRoute } from '../../components/ProtectedRoute';
import { UserStateRouter } from '../../components/routing';
import { OnboardingFlowContainer } from '../../components/onboarding';

export default function ConnectChannelRoute() {
  return (
    <ProtectedRoute>
      <UserStateRouter allowedStates={['has_tenants_needs_onboarding']}>
        <OnboardingFlowContainer />
      </UserStateRouter>
    </ProtectedRoute>
  );
}
