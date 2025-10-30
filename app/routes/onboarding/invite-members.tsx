import { ProtectedRoute } from '../../components/ProtectedRoute';
import { UserStateRouter } from '../../components/routing';
import { OnboardingFlowContainer } from '../../components/onboarding';

export default function InviteMembersRoute() {
  return (
    <ProtectedRoute>
      <UserStateRouter allowedStates={[]}>
        <OnboardingFlowContainer />
      </UserStateRouter>
    </ProtectedRoute>
  );
}
