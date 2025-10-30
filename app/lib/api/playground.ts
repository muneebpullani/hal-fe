import { apiClient } from './client';
import { PLAYGROUND_ENDPOINTS } from './endpoints/playground';
import type {
  CreatePlaygroundSessionResponse,
  PlaygroundSessionResponse,
  UpdatePlaygroundAgentRequest,
  PlaygroundAgentUpdateResponse,
  PlaygroundConfigOverrides,
  PlaygroundConfigResponse,
  ExtendPlaygroundSessionResponse,
  DeletePlaygroundSessionResponse,
  WebChatMessageRequest,
  WebChatMessageResponse,
} from '../../types/playground';

export class PlaygroundApiClient {
  /**
   * Create a new playground session
   */
  async createSession(): Promise<CreatePlaygroundSessionResponse> {
    return await apiClient.post<CreatePlaygroundSessionResponse>(
      PLAYGROUND_ENDPOINTS.SESSIONS(),
      {}
    );
  }

  /**
   * Get playground session details
   */
  async getSession(sessionId: string): Promise<PlaygroundSessionResponse> {
    return await apiClient.get<PlaygroundSessionResponse>(
      PLAYGROUND_ENDPOINTS.SESSION_DETAIL(sessionId)
    );
  }

  /**
   * Update the selected agent and version for a playground session
   */
  async updateAgent(
    sessionId: string,
    agentId: string,
    version: string
  ): Promise<PlaygroundAgentUpdateResponse> {
    const request: UpdatePlaygroundAgentRequest = {
      agent_id: agentId,
      version,
    };

    return await apiClient.put<PlaygroundAgentUpdateResponse>(
      PLAYGROUND_ENDPOINTS.SESSION_AGENT(sessionId),
      request
    );
  }

  /**
   * Set configuration overrides for a playground session
   */
  async setConfig(
    sessionId: string,
    overrides: PlaygroundConfigOverrides
  ): Promise<PlaygroundAgentUpdateResponse> {
    return await apiClient.put<PlaygroundAgentUpdateResponse>(
      PLAYGROUND_ENDPOINTS.SESSION_CONFIG(sessionId),
      overrides
    );
  }

  /**
   * Get current configuration overrides for a playground session
   */
  async getConfig(sessionId: string): Promise<PlaygroundConfigResponse> {
    return await apiClient.get<PlaygroundConfigResponse>(
      PLAYGROUND_ENDPOINTS.SESSION_CONFIG(sessionId)
    );
  }

  /**
   * Delete configuration overrides for a playground session
   */
  async deleteConfig(sessionId: string): Promise<PlaygroundAgentUpdateResponse> {
    return await apiClient.delete<PlaygroundAgentUpdateResponse>(
      PLAYGROUND_ENDPOINTS.SESSION_CONFIG(sessionId)
    );
  }

  /**
   * Extend the TTL of a playground session by 2 hours
   */
  async extendSession(sessionId: string): Promise<ExtendPlaygroundSessionResponse> {
    return await apiClient.post<ExtendPlaygroundSessionResponse>(
      PLAYGROUND_ENDPOINTS.SESSION_EXTEND(sessionId)
    );
  }

  /**
   * Delete a playground session
   */
  async deleteSession(sessionId: string): Promise<DeletePlaygroundSessionResponse> {
    return await apiClient.delete<DeletePlaygroundSessionResponse>(
      PLAYGROUND_ENDPOINTS.SESSION_DETAIL(sessionId)
    );
  }

  /**
   * Send a message through playground session
   */
  async sendMessage(
    message: string,
    webchatSessionId: string,
    playgroundSessionId: string,
    fcmToken?: string
  ): Promise<WebChatMessageResponse> {
    const request: WebChatMessageRequest = {
      message,
      session_id: webchatSessionId,
      fcm_token: fcmToken, // Include FCM token for notifications
    };

    // Use playground-specific endpoint with JWT token authentication
    return await apiClient.post<WebChatMessageResponse>(
      PLAYGROUND_ENDPOINTS.SEND_MESSAGE(playgroundSessionId),
      request
    );
  }
}

// Export singleton instance
export const playgroundApiClient = new PlaygroundApiClient();
