import { useState, useEffect, useCallback } from 'react';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { 
  MessageSquare, 
  Monitor, 
  Play, 
  Clock,
  ChevronDown
} from 'lucide-react';
import { apiClient } from '~/lib/api/client';

interface Session {
  session_id: string;
  user_id: string;
  platform: string;
  tenant_id?: string;
  status: string;
  created_at: number;
  last_active: number;
  message_count: number;
  thread_id?: string;
  metadata: Record<string, any>;
}

interface SessionSwitcherProps {
  currentSessionId?: string;
  onSessionSwitch?: (sessionId: string) => void;
  className?: string;
}

export function SessionSwitcher({ 
  currentSessionId, 
  onSessionSwitch, 
  className 
}: SessionSwitcherProps) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load active sessions
  const loadActiveSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get('/multi-session/sessions/active');
      const activeSessions = Object.values(response.data).flat() as Session[];
      
      // Sort by last_active (most recent first)
      activeSessions.sort((a, b) => b.last_active - a.last_active);
      
      setSessions(activeSessions);
    } catch (err: any) {
      console.error('Failed to load active sessions:', err);
      setError(err.response?.data?.detail || 'Failed to load sessions');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load sessions on mount
  useEffect(() => {
    loadActiveSessions();
  }, [loadActiveSessions]);

  // Handle session switch
  const handleSessionSwitch = useCallback(async (sessionId: string) => {
    try {
      await apiClient.post(`/multi-session/sessions/${sessionId}/switch`);
      onSessionSwitch?.(sessionId);
    } catch (err: any) {
      console.error('Failed to switch session:', err);
      setError(err.response?.data?.detail || 'Failed to switch session');
    }
  }, [onSessionSwitch]);

  // Get platform icon
  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'web_chat':
        return <MessageSquare className="h-4 w-4" />;
      case 'dashboard':
        return <Monitor className="h-4 w-4" />;
      case 'playground':
        return <Play className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  // Get platform color
  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'web_chat':
        return 'bg-blue-100 text-blue-800';
      case 'dashboard':
        return 'bg-green-100 text-green-800';
      case 'playground':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Format timestamp
  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  // Get current session info
  const currentSession = sessions.find(s => s.session_id === currentSessionId);

  if (loading) {
    return (
      <div className={className}>
        <Button variant="outline" disabled>
          <Clock className="h-4 w-4 mr-2 animate-spin" />
          Loading sessions...
        </Button>
      </div>
    );
  }

  if (error) {
    return (
      <div className={className}>
        <Button variant="outline" disabled>
          Error loading sessions
        </Button>
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className={className}>
        <Button variant="outline" disabled>
          No active sessions
        </Button>
      </div>
    );
  }

  return (
    <div className={className}>
      <Select
        value={currentSessionId || ''}
        onValueChange={handleSessionSwitch}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select session">
            {currentSession ? (
              <div className="flex items-center gap-2">
                {getPlatformIcon(currentSession.platform)}
                <span className="capitalize">
                  {currentSession.platform.replace('_', ' ')}
                </span>
                <Badge variant="secondary" className={getPlatformColor(currentSession.platform)}>
                  {currentSession.message_count} msgs
                </Badge>
                <span className="text-muted-foreground text-sm">
                  {formatTimestamp(currentSession.last_active)}
                </span>
              </div>
            ) : (
              'Select session'
            )}
          </SelectValue>
        </SelectTrigger>
        
        <SelectContent>
          {sessions.map(session => (
            <SelectItem key={session.session_id} value={session.session_id}>
              <div className="flex items-center gap-2">
                {getPlatformIcon(session.platform)}
                <span className="capitalize">
                  {session.platform.replace('_', ' ')}
                </span>
                <Badge variant="secondary" className={getPlatformColor(session.platform)}>
                  {session.message_count} msgs
                </Badge>
                <span className="text-muted-foreground text-sm">
                  {formatTimestamp(session.last_active)}
                </span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}







