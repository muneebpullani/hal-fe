import { ProtectedRoute } from '../../components/ProtectedRoute';
import { UserStateRouter } from '../../components/routing';
import { OnboardingFlowContainer } from '../../components/onboarding';

export default function CompanySetupRoute() {
  return (
    <ProtectedRoute>
      <UserStateRouter allowedStates={['needs_tenant', 'has_tenants_needs_onboarding']}>
        <OnboardingFlowContainer />
      </UserStateRouter>
    </ProtectedRoute>
  );
}
