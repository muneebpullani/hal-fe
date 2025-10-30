export const CHAT_ENDPOINTS = {
  LIST: (tenantId: string) => `/tenants/${tenantId}/chats`,
  DETAIL: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}`,
  CREATE: (tenantId: string) => `/tenants/${tenantId}/chats`,
  UPDATE: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}`,
  DELETE: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}`,
  MESSAGES: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}/messages`,
  SEND_MESSAGE: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}/messages`,
  MARK_READ: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}/read`,
  ASSIGN: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}/assign`,
  CLOSE: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}/close`,
  REOPEN: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}/reopen`,
  STATS: (tenantId: string) => `/tenants/${tenantId}/chats/stats`,
} as const;

export const CHAT_SNAPSHOT_ENDPOINTS = {
  LIST: () => `/chat/chat-snapshots`,
  HISTORY: (chatId: string) => `/chat/history/${chatId}`,
};

export type ChatEndpoint = 
  | ReturnType<typeof CHAT_ENDPOINTS.LIST>
  | ReturnType<typeof CHAT_ENDPOINTS.DETAIL>
  | ReturnType<typeof CHAT_ENDPOINTS.CREATE>
  | ReturnType<typeof CHAT_ENDPOINTS.UPDATE>
  | ReturnType<typeof CHAT_ENDPOINTS.DELETE>
  | ReturnType<typeof CHAT_ENDPOINTS.MESSAGES>
  | ReturnType<typeof CHAT_ENDPOINTS.SEND_MESSAGE>
  | ReturnType<typeof CHAT_ENDPOINTS.MARK_READ>
  | ReturnType<typeof CHAT_ENDPOINTS.ASSIGN>
  | ReturnType<typeof CHAT_ENDPOINTS.CLOSE>
  | ReturnType<typeof CHAT_ENDPOINTS.REOPEN>
  | ReturnType<typeof CHAT_ENDPOINTS.STATS>; 