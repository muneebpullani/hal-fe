import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Loader2, Play, Trash2, Clock, Bot, Zap } from 'lucide-react';
import { usePlayground } from '~/hooks/api/usePlayground';

interface SessionManagerProps {
  className?: string;
}

export function SessionManager({ className }: SessionManagerProps) {
  const {
    session,
    loading,
    error,
    createSession,
    extendSession,
    deleteSession,
  } = usePlayground();

  const [isCreating, setIsCreating] = useState(false);
  const [isExtending, setIsExtending] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleCreateSession = async () => {
    setIsCreating(true);
    try {
      await createSession();
    } catch (err) {
      console.error('Failed to create session:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleExtendSession = async () => {
    setIsExtending(true);
    try {
      await extendSession();
    } catch (err) {
      console.error('Failed to extend session:', err);
    } finally {
      setIsExtending(false);
    }
  };

  const handleDeleteSession = async () => {
    setIsDeleting(true);
    try {
      await deleteSession();
    } catch (err) {
      console.error('Failed to delete session:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const formatExpirationTime = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    
    if (diff < 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    } else {
      return `${minutes}m remaining`;
    }
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Play className="h-4 w-4" />
          Session
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {!session ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Bot className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Active Session</h3>
            <p className="text-muted-foreground mb-4">
              Create a playground session to start experimenting with agent configurations
            </p>
            <Button 
              onClick={handleCreateSession} 
              disabled={loading || isCreating}
              className="w-full"
            >
              {isCreating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Session...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Create Session
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Session Info */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Active Session</h3>
                  <p className="text-sm text-muted-foreground">
                    ID: {session.session_id}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs">
                  <Clock className="mr-1 h-3 w-3" />
                  {formatExpirationTime(session.expires_at)}
                </Badge>
              </div>

              {/* Session Details */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Created:</span>
                  <p className="font-medium">
                    {new Date(session.created_at * 1000).toLocaleString()}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Expires:</span>
                  <p className="font-medium">
                    {new Date(session.expires_at * 1000).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Agent Info */}
              {session.selected_agent_id && (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Bot className="h-4 w-4" />
                    <span className="text-sm font-medium">Selected Agent</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{session.selected_agent_id}</Badge>
                    {session.selected_version && (
                      <Badge variant="outline">{session.selected_version}</Badge>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Session Actions */}
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={handleExtendSession} 
                disabled={loading || isExtending}
                className="flex-1"
              >
                {isExtending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Extending...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-4 w-4" />
                    Extend Session
                  </>
                )}
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleDeleteSession} 
                disabled={loading || isDeleting}
                className="flex-1"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Session
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}



