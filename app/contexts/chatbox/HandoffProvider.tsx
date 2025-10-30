import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { requestHandoff, getHandoffStatus, cancelHandoff } from '~/lib/chatbox/api-service';
import { useUser } from './UserProvider';

interface HandoffContextType {
  handoffStatus: 'none' | 'requested' | 'in_progress' | 'completed' | 'cancelled';
  requestHandoffToHuman: (reason?: string, priority?: 'low' | 'medium' | 'high') => Promise<void>;
  cancelHandoffRequest: () => Promise<void>;
  refreshHandoffStatus: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const HandoffContext = createContext<HandoffContextType | undefined>(undefined);

interface HandoffProviderProps {
  children: ReactNode;
  tenantSlug: string;
}

export function HandoffProvider({ children, tenantSlug }: HandoffProviderProps) {
  const [handoffStatus, setHandoffStatus] = useState<'none' | 'requested' | 'in_progress' | 'completed' | 'cancelled'>('none');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { user } = useUser();

  const requestHandoffToHuman = useCallback(async (reason?: string, priority: 'low' | 'medium' | 'high' = 'medium') => {
    if (!user?.web_user_id || !tenantSlug) {
      throw new Error('User or tenant not available');
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await requestHandoff({
        tenantSlug,
        userId: user.web_user_id,
        reason,
        priority,
      });

      if (response.status === 'success') {
        setHandoffStatus('requested');
        console.log('Handoff requested successfully');
      } else {
        throw new Error(response.message || 'Failed to request handoff');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to request handoff';
      setError(errorMessage);
      console.error('Error requesting handoff:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [user?.web_user_id, tenantSlug]);

  const cancelHandoffRequest = useCallback(async () => {
    if (!user?.web_user_id || !tenantSlug) {
      throw new Error('User or tenant not available');
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await cancelHandoff({
        tenantSlug,
        userId: user.web_user_id,
      });

      if (response.status === 'success') {
        setHandoffStatus('cancelled');
        console.log('Handoff cancelled successfully');
      } else {
        throw new Error(response.message || 'Failed to cancel handoff');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to cancel handoff';
      setError(errorMessage);
      console.error('Error cancelling handoff:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [user?.web_user_id, tenantSlug]);

  const refreshHandoffStatus = useCallback(async () => {
    if (!user?.web_user_id || !tenantSlug) {
      return;
    }

    try {
      const response = await getHandoffStatus({
        tenantSlug,
        userId: user.web_user_id,
      });

      if (response.status === 'success' && response.data?.status) {
        setHandoffStatus(response.data.status);
      }
    } catch (err) {
      console.error('Error refreshing handoff status:', err);
    }
  }, [user?.web_user_id, tenantSlug]);

  const value: HandoffContextType = {
    handoffStatus,
    requestHandoffToHuman,
    cancelHandoffRequest,
    refreshHandoffStatus,
    isLoading,
    error,
  };

  return (
    <HandoffContext.Provider value={value}>
      {children}
    </HandoffContext.Provider>
  );
}

export function useHandoff() {
  const context = useContext(HandoffContext);
  if (context === undefined) {
    throw new Error('useHandoff must be used within a HandoffProvider');
  }
  return context;
}
