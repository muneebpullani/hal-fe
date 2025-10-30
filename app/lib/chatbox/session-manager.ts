// Session management utilities for webchat persistence
export interface WebchatSession {
  sessionId: string;
  tenantSlug: string;
  tenantId: string;
  userId: string;
  firebaseCustomToken?: string;
  createdAt: number;
  lastActivity: number;
  isAuthenticated: boolean;
}

const SESSION_STORAGE_KEY = 'webchat_session';
const SESSION_EXPIRY_HOURS = 24; // Sessions expire after 24 hours

export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function getStoredSession(): WebchatSession | null {
  try {
    const stored = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!stored) return null;

    const session: WebchatSession = JSON.parse(stored);
    
    // Check if session is expired
    const now = Date.now();
    const sessionAge = now - session.createdAt;
    const maxAge = SESSION_EXPIRY_HOURS * 60 * 60 * 1000; // Convert hours to milliseconds
    
    if (sessionAge > maxAge) {
      console.log('🕒 Webchat session expired, clearing stored session');
      clearStoredSession();
      return null;
    }

    console.log('✅ Retrieved valid webchat session:', {
      sessionId: session.sessionId,
      tenantSlug: session.tenantSlug,
      isAuthenticated: session.isAuthenticated,
      age: Math.round(sessionAge / (60 * 1000)) + ' minutes'
    });

    return session;
  } catch (error) {
    console.error('❌ Error retrieving webchat session:', error);
    clearStoredSession();
    return null;
  }
}

export function storeSession(session: WebchatSession): void {
  try {
    const sessionToStore = {
      ...session,
      lastActivity: Date.now()
    };
    
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionToStore));
    
    console.log('💾 Stored webchat session:', {
      sessionId: session.sessionId,
      tenantSlug: session.tenantSlug,
      isAuthenticated: session.isAuthenticated
    });
  } catch (error) {
    console.error('❌ Error storing webchat session:', error);
  }
}

export function updateSessionActivity(sessionId: string): void {
  try {
    const stored = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!stored) return;

    const session: WebchatSession = JSON.parse(stored);
    if (session.sessionId === sessionId) {
      session.lastActivity = Date.now();
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch (error) {
    console.error('❌ Error updating session activity:', error);
  }
}

export function clearStoredSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    console.log('🗑️ Cleared webchat session from storage');
  } catch (error) {
    console.error('❌ Error clearing webchat session:', error);
  }
}

export function createNewSession(tenantSlug: string): WebchatSession {
  const session: WebchatSession = {
    sessionId: generateSessionId(),
    tenantSlug,
    tenantId: '',
    userId: '',
    createdAt: Date.now(),
    lastActivity: Date.now(),
    isAuthenticated: false
  };

  storeSession(session);
  return session;
}

export function updateSessionWithAuthData(
  session: WebchatSession,
  authData: {
    tenantId: string;
    userId: string;
    firebaseCustomToken?: string;
  }
): WebchatSession {
  const updatedSession: WebchatSession = {
    ...session,
    tenantId: authData.tenantId,
    userId: authData.userId,
    firebaseCustomToken: authData.firebaseCustomToken,
    isAuthenticated: true,
    lastActivity: Date.now()
  };

  storeSession(updatedSession);
  return updatedSession;
}

// Check if we have a valid session for the current tenant
export function hasValidSessionForTenant(tenantSlug: string): boolean {
  const session = getStoredSession();
  return session?.tenantSlug === tenantSlug && session?.isAuthenticated === true;
}

// Get session info for debugging
export function getSessionInfo(): {
  hasSession: boolean;
  sessionId?: string;
  tenantSlug?: string;
  isAuthenticated?: boolean;
  age?: string;
} {
  const session = getStoredSession();
  if (!session) {
    return { hasSession: false };
  }

  const age = Math.round((Date.now() - session.createdAt) / (60 * 1000));
  
  return {
    hasSession: true,
    sessionId: session.sessionId,
    tenantSlug: session.tenantSlug,
    isAuthenticated: session.isAuthenticated,
    age: `${age} minutes`
  };
}
