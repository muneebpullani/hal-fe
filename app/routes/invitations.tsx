import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useUserState } from '../hooks/api/useTenants';
import { useAuth } from '../contexts/AuthContext';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { UserStateRouter } from '../components/routing';
import { CheckCircle, X, Users, Building2 } from 'lucide-react';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('INVITATIONS');

function InvitationsContent() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { data: userState, isLoading, error } = useUserState(isAuthenticated);
  const [acceptedInvitations, setAcceptedInvitations] = useState<string[]>([]);

  const handleAcceptInvitation = (invitationId: string) => {
    setAcceptedInvitations(prev => [...prev, invitationId]);
    // TODO: Implement accept invitation API call
    console.log('Accepting invitation:', invitationId);
  };

  const handleDeclineInvitation = (invitationId: string) => {
    // TODO: Implement decline invitation API call
    console.log('Declining invitation:', invitationId);
  };

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <LoadingSpinner size="lg" />
          <p className="text-gray-600">Loading invitations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <Users className="w-8 h-8 text-red-600" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900">Error Loading Invitations</h2>
            <p className="text-gray-600">
              We couldn't load your invitations. Please try refreshing the page.
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  const pendingInvitations = userState?.invitations || [];

  if (pendingInvitations.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-gray-900">No Pending Invitations</h2>
            <p className="text-gray-600">
              You don't have any pending workspace invitations.
            </p>
          </div>
          <button
            onClick={handleGoToDashboard}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center space-y-6 mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto">
            <Users className="w-10 h-10 text-white" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">
              Workspace Invitations
            </h1>
            <p className="text-lg text-gray-600">
              You've been invited to join {pendingInvitations.length} workspace{pendingInvitations.length > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Invitations List */}
        <div className="space-y-4">
          {pendingInvitations.map((invitation) => (
            <div key={invitation.invitation_id} className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>
                  
                  <div className="space-y-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{invitation.tenant_name}</h3>
                      <p className="text-sm text-gray-600">
                        Invited by {invitation.invited_by_name} as {invitation.role}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>Expires: {new Date(invitation.expires_at).toLocaleDateString()}</span>
                      <span>Role: {invitation.role}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  {acceptedInvitations.includes(invitation.invitation_id) ? (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-medium">Accepted</span>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => handleAcceptInvitation(invitation.invitation_id)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleDeclineInvitation(invitation.invitation_id)}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 text-sm font-medium"
                      >
                        Decline
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-8 text-center">
          <button
            onClick={handleGoToDashboard}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
          >
            Continue to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default function InvitationsRoute() {
  return (
    <UserStateRouter allowedStates={['has_invitations']}>
      <InvitationsContent />
    </UserStateRouter>
  );
}
