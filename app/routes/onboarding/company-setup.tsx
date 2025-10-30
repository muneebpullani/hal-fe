import { ProtectedRoute } from '../../components/ProtectedRoute';
import { UserStateRouter } from '../../components/routing';
import { OnboardingFlowContainer } from '../../components/onboarding';
import { createMetaByKey } from '../../lib/utils/page-titles';

export const meta = createMetaByKey('COMPANY_SETUP');

export default function CompanySetupRoute() {
  return (
    <ProtectedRoute>
      <UserStateRouter allowedStates={['needs_tenant']}>
        <OnboardingFlowContainer />
      </UserStateRouter>
    </ProtectedRoute>
  );
}
