import { ProtectedRoute } from '../../components/ProtectedRoute';
import { UserStateRouter } from '../../components/routing';
import { OnboardingFlowContainer } from '../../components/onboarding';
import { createMetaByKey } from '../../lib/utils/page-titles';

export const meta = createMetaByKey('CONNECT_CHANNEL');

export default function ConnectChannelRoute() {
  return (
    <ProtectedRoute>
      <UserStateRouter allowedStates={[]}>
        <OnboardingFlowContainer />
      </UserStateRouter>
    </ProtectedRoute>
  );
}
