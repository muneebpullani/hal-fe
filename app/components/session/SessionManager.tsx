import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { ScrollArea } from '~/components/ui/scroll-area';
import { Separator } from '~/components/ui/separator';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { 
  MessageSquare, 
  Monitor, 
  Play, 
  Clock, 
  Archive, 
  Trash2, 
  RefreshCw,
  Plus,
  ChevronRight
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

interface SessionSummary {
  user_id: string;
  total_active_sessions: number;
  platforms: Record<string, {
    session_count: number;
    total_messages: number;
    last_active: number;
  }>;
  last_active: number;
}

interface SessionManagerProps {
  currentSessionId?: string;
  onSessionSwitch?: (sessionId: string) => void;
  className?: string;
}

export function SessionManager({ 
  currentSessionId, 
  onSessionSwitch, 
  className 
}: SessionManagerProps) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'web_chat' | 'dashboard' | 'playground'>('all');

  // Load sessions and summary
  const loadSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [sessionsResponse, summaryResponse] = await Promise.all([
        apiClient.get('/multi-session/sessions'),
        apiClient.get('/multi-session/sessions/summary')
      ]);

      setSessions(sessionsResponse.data);
      setSummary(summaryResponse.data);
    } catch (err: any) {
      console.error('Failed to load sessions:', err);
      setError(err.response?.data?.detail || 'Failed to load sessions');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load sessions on mount
  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  // Handle session switch
  const handleSessionSwitch = useCallback(async (sessionId: string) => {
    try {
      await apiClient.post(`/multi-session/sessions/${sessionId}/switch`);
      onSessionSwitch?.(sessionId);
      
      // Reload sessions to update activity
      await loadSessions();
    } catch (err: any) {
      console.error('Failed to switch session:', err);
      setError(err.response?.data?.detail || 'Failed to switch session');
    }
  }, [onSessionSwitch, loadSessions]);

  // Handle session archive
  const handleArchiveSession = useCallback(async (sessionId: string) => {
    try {
      await apiClient.post(`/multi-session/sessions/${sessionId}/archive`);
      await loadSessions();
    } catch (err: any) {
      console.error('Failed to archive session:', err);
      setError(err.response?.data?.detail || 'Failed to archive session');
    }
  }, [loadSessions]);

  // Handle session delete
  const handleDeleteSession = useCallback(async (sessionId: string) => {
    try {
      await apiClient.delete(`/multi-session/sessions/${sessionId}`);
      await loadSessions();
    } catch (err: any) {
      console.error('Failed to delete session:', err);
      setError(err.response?.data?.detail || 'Failed to delete session');
    }
  }, [loadSessions]);

  // Filter sessions by platform
  const filteredSessions = sessions.filter(session => {
    if (activeTab === 'all') return true;
    return session.platform === activeTab;
  });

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

  // Get status badge variant
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'active':
        return 'default';
      case 'archived':
        return 'secondary';
      case 'inactive':
        return 'outline';
      default:
        return 'outline';
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <RefreshCw className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading sessions...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Sessions</span>
          <Button
            size="sm"
            variant="outline"
            onClick={loadSessions}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </CardTitle>
        
        {summary && (
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{summary.total_active_sessions} active sessions</span>
            <span>•</span>
            <span>Last active: {formatTimestamp(summary.last_active)}</span>
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Platform Tabs */}
        <div className="flex gap-2">
          {[
            { key: 'all', label: 'All', count: sessions.length },
            { key: 'web_chat', label: 'Webchat', count: sessions.filter(s => s.platform === 'web_chat').length },
            { key: 'dashboard', label: 'Dashboard', count: sessions.filter(s => s.platform === 'dashboard').length },
            { key: 'playground', label: 'Playground', count: sessions.filter(s => s.platform === 'playground').length },
          ].map(tab => (
            <Button
              key={tab.key}
              size="sm"
              variant={activeTab === tab.key ? 'default' : 'outline'}
              onClick={() => setActiveTab(tab.key as any)}
              className="flex items-center gap-1"
            >
              {tab.label}
              <Badge variant="secondary" className="ml-1">
                {tab.count}
              </Badge>
            </Button>
          ))}
        </div>

        <Separator />

        {/* Sessions List */}
        <ScrollArea className="h-96">
          <div className="space-y-2">
            {filteredSessions.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                No sessions found
              </div>
            ) : (
              filteredSessions.map(session => (
                <div
                  key={session.session_id}
                  className={`p-3 border rounded-lg hover:bg-muted/50 transition-colors ${
                    currentSessionId === session.session_id ? 'ring-2 ring-primary' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getPlatformIcon(session.platform)}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            {session.platform.replace('_', ' ')}
                          </span>
                          <Badge variant={getStatusVariant(session.status)}>
                            {session.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {session.message_count} messages • {formatTimestamp(session.last_active)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {currentSessionId !== session.session_id && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSessionSwitch(session.session_id)}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      )}
                      
                      {session.status === 'active' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleArchiveSession(session.session_id)}
                        >
                          <Archive className="h-4 w-4" />
                        </Button>
                      )}
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteSession(session.session_id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}







