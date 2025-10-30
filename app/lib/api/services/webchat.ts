import { apiClient } from '../client';

export interface WebChatMessage {
  message_id: string;
  content: string;
  content_type: string;
  sender: {
    source: string;
    id: string;
    name: string;
  };
  timestamp: {
    sent: number;
    delivered?: number;
    read?: number;
  };
  platform: string;
  response_time?: number;
  reactions: Record<string, string[]>;
  metadata: Record<string, any>;
}

export interface WebChatMessageHistoryResponse {
  status: string;
  data: {
    user_id: string;
    firebase_uid?: string;
    user_type: string;
    chatbox_id: string;
    messages: WebChatMessage[];
    pagination: {
      total: number;
      limit: number;
      offset: number;
      has_more: boolean;
      total_pages: number;
      current_page: number;
    };
    filters: {
      include_ai_responses: boolean;
      include_human_responses: boolean;
      user_type: string;
    };
  };
}

export interface WebChatMessageHistoryParams {
  user_id: string;
  user_type?: 'guest' | 'registered';
  firebase_uid?: string;
  limit?: number;
  offset?: number;
  include_ai_responses?: boolean;
  include_human_responses?: boolean;
}

export async function fetchWebChatMessageHistory(params: WebChatMessageHistoryParams): Promise<WebChatMessageHistoryResponse> {
  const {
    user_id,
    user_type = 'guest',
    firebase_uid,
    limit = 50,
    offset = 0,
    include_ai_responses = true,
    include_human_responses = true
  } = params;

  const queryParams = new URLSearchParams({
    user_type,
    limit: limit.toString(),
    offset: offset.toString(),
    include_ai_responses: include_ai_responses.toString(),
    include_human_responses: include_human_responses.toString()
  });

  if (firebase_uid) {
    queryParams.append('firebase_uid', firebase_uid);
  }

  const response = await apiClient.get<WebChatMessageHistoryResponse>(
    `/web-chat/user/${user_id}/messages?${queryParams.toString()}`
  );

  return response;
}

export async function fetchWebChatSession(sessionId: string) {
  const response = await apiClient.get(`/web-chat/session/${sessionId}`);
  return response;
}

export async function fetchWebChatStats() {
  const response = await apiClient.get('/web-chat/stats');
  return response;
}

export async function fetchWebChatUsers(tenantId?: string) {
  const queryParams = tenantId ? `?tenant_id=${tenantId}` : '';
  const response = await apiClient.get(`/web-chat/users${queryParams}`);
  return response;
}






