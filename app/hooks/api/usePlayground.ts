import { useState, useCallback, useEffect } from 'react';
import { playgroundApiClient } from '../../lib/api/playground';
import type {
  PlaygroundSession,
  PlaygroundConfigOverrides,
  CreatePlaygroundSessionResponse,
  WebChatMessageResponse,
  UsePlaygroundReturn,
} from '../types/playground';

const SESSION_STORAGE_KEY = 'playground_session';

export const usePlayground = (): UsePlaygroundReturn => {
  const [session, setSession] = useState<PlaygroundSession | null>(null);
  const [config, setConfig] = useState<PlaygroundConfigOverrides | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load session from localStorage on mount
  useEffect(() => {
    const loadSessionFromStorage = async () => {
      try {
        const storedSession = localStorage.getItem(SESSION_STORAGE_KEY);
        if (storedSession) {
          const sessionData = JSON.parse(storedSession);
          // Verify session is still valid
          if (sessionData.expires_at > Date.now() / 1000) {
            setSession(sessionData);
            // Load config if session exists
            try {
              const configResponse = await playgroundApiClient.getConfig(sessionData.session_id);
              setConfig(configResponse.overrides);
            } catch (err) {
              // Config might not exist yet, that's okay
              console.log('No config found for existing session');
            }
          } else {
            // Session expired, remove from storage
            localStorage.removeItem(SESSION_STORAGE_KEY);
            await createNewSession();
          }
        } else {
          // No session in storage, create one
          await createNewSession();
        }
      } catch (err) {
        console.error('Error loading session from storage:', err);
        await createNewSession();
      }
    };

    loadSessionFromStorage();
  }, []);

  const createNewSession = async (): Promise<CreatePlaygroundSessionResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await playgroundApiClient.createSession();
      
      // Fetch the full session details
      const sessionDetails = await playgroundApiClient.getSession(response.session_id);
      setSession(sessionDetails.session);
      
      // Save to localStorage
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionDetails.session));
      
      return response;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to create playground session';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createSession = useCallback(async (): Promise<CreatePlaygroundSessionResponse> => {
    return await createNewSession();
  }, []);

  const updateAgent = useCallback(async (agentId: string, version: string): Promise<void> => {
    if (!session) {
      throw new Error('No active playground session');
    }

    setLoading(true);
    setError(null);

    try {
      await playgroundApiClient.updateAgent(session.session_id, agentId, version);
      
      // Refresh session data
      const updatedSession = await playgroundApiClient.getSession(session.session_id);
      setSession(updatedSession.session);
      
      // Update localStorage
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession.session));
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to update agent';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [session]);

  const setConfigOverrides = useCallback(async (overrides: PlaygroundConfigOverrides): Promise<void> => {
    if (!session) {
      throw new Error('No active playground session');
    }

    setLoading(true);
    setError(null);

    try {
      await playgroundApiClient.setConfig(session.session_id, overrides);
      setConfig(overrides);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to set configuration overrides';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [session]);

  const getConfigOverrides = useCallback(async (): Promise<PlaygroundConfigOverrides> => {
    if (!session) {
      throw new Error('No active playground session');
    }

    setLoading(true);
    setError(null);

    try {
      const response = await playgroundApiClient.getConfig(session.session_id);
      setConfig(response.overrides);
      return response.overrides;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to get configuration overrides';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [session]);

  const extendSession = useCallback(async (): Promise<void> => {
    if (!session) {
      throw new Error('No active playground session');
    }

    setLoading(true);
    setError(null);

    try {
      const response = await playgroundApiClient.extendSession(session.session_id);
      
      // Update session with new expiration time
      const updatedSession = {
        ...session,
        expires_at: response.new_expires_at
      };
      setSession(updatedSession);
      
      // Update localStorage
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updatedSession));
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to extend playground session';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [session]);

  const deleteSession = useCallback(async (): Promise<void> => {
    if (!session) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await playgroundApiClient.deleteSession(session.session_id);
      setSession(null);
      setConfig(null);
      
      // Remove from localStorage
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to delete playground session';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [session]);

  const sendMessage = useCallback(async (
    message: string,
    webchatSessionId: string,
    fcmToken?: string
  ): Promise<WebChatMessageResponse> => {
    if (!session) {
      throw new Error('No active playground session');
    }

    setLoading(true);
    setError(null);

    try {
      const response = await playgroundApiClient.sendMessage(
        message,
        webchatSessionId,
        session.session_id,
        fcmToken
      );
      return response;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to send message';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [session]);

  return {
    session,
    config,
    loading,
    error,
    createSession,
    updateAgent,
    setConfig: setConfigOverrides,
    getConfig: getConfigOverrides,
    extendSession,
    deleteSession,
    sendMessage,
  };
};