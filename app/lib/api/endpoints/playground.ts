export const PLAYGROUND_ENDPOINTS = {
  SESSIONS: () => `/playground/sessions`,
  SESSION_DETAIL: (sessionId: string) => `/playground/sessions/${sessionId}`,
  SESSION_AGENT: (sessionId: string) => `/playground/sessions/${sessionId}/agent`,
  SESSION_CONFIG: (sessionId: string) => `/playground/sessions/${sessionId}/config`,
  SESSION_EXTEND: (sessionId: string) => `/playground/sessions/${sessionId}/extend`,
  SEND_MESSAGE: (sessionId: string) => `/playground/sessions/${sessionId}/send-message`,
} as const;

export type PlaygroundEndpoint = 
  | ReturnType<typeof PLAYGROUND_ENDPOINTS.SESSIONS>
  | ReturnType<typeof PLAYGROUND_ENDPOINTS.SESSION_DETAIL>
  | ReturnType<typeof PLAYGROUND_ENDPOINTS.SESSION_AGENT>
  | ReturnType<typeof PLAYGROUND_ENDPOINTS.SESSION_CONFIG>
  | ReturnType<typeof PLAYGROUND_ENDPOINTS.SESSION_EXTEND>
  | ReturnType<typeof PLAYGROUND_ENDPOINTS.SEND_MESSAGE>;
