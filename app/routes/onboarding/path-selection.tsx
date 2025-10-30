import { useNavigate } from 'react-router';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import { UserStateRouter } from '../../components/routing';
import { OnboardingFlowContainer } from '../../components/onboarding';
import { createMetaByKey } from '../../lib/utils/page-titles';

export const meta = createMetaByKey('PATH_SELECTION');

export default function PathSelectionRoute() {
  return (
    <ProtectedRoute>
      <UserStateRouter allowedStates={[]}>
        <OnboardingFlowContainer />
      </UserStateRouter>
    </ProtectedRoute>
  );
}

