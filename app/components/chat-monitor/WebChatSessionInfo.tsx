import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Badge } from '~/components/ui/badge';
import { useWebChatSession } from '~/hooks/chat/useWebChatMessageHistory';
import { Calendar, Clock, MessageCircle, User } from 'lucide-react';

interface WebChatSessionInfoProps {
  sessionId: string;
  className?: string;
}

export function WebChatSessionInfo({ sessionId, className = '' }: WebChatSessionInfoProps) {
  const { data, isLoading, error } = useWebChatSession(sessionId);

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Session Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground text-sm">Loading session info...</div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Session Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-destructive text-sm">Failed to load session info</div>
        </CardContent>
      </Card>
    );
  }

  if (!data?.data) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Session Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground text-sm">Session not found</div>
        </CardContent>
      </Card>
    );
  }

  const session = data.data;
  const createdDate = new Date(session.created_at * 1000);
  const lastActiveDate = new Date(session.last_active * 1000);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Session Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Session Status */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Status:</span>
          <Badge variant={session.status === 'active' ? 'default' : 'secondary'}>
            {session.status}
          </Badge>
        </div>

        {/* User Type */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">User Type:</span>
          <Badge variant={session.user_type === 'registered' ? 'default' : 'outline'}>
            {session.user_type}
          </Badge>
        </div>

        {/* Session ID */}
        <div className="space-y-1">
          <span className="text-sm font-medium">Session ID:</span>
          <div className="text-xs font-mono bg-muted p-2 rounded">
            {session.session_id}
          </div>
        </div>

        {/* User ID */}
        <div className="space-y-1">
          <span className="text-sm font-medium">User ID:</span>
          <div className="text-xs font-mono bg-muted p-2 rounded">
            {session.user_id}
          </div>
        </div>

        {/* Message Count */}
        <div className="flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Messages:</span>
          <span className="text-sm">{session.message_count || 0}</span>
        </div>

        {/* Created At */}
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Created:</span>
          <span className="text-sm">{createdDate.toLocaleString()}</span>
        </div>

        {/* Last Active */}
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Last Active:</span>
          <span className="text-sm">{lastActiveDate.toLocaleString()}</span>
        </div>

        {/* Tenant ID */}
        {session.tenant_id && (
          <div className="space-y-1">
            <span className="text-sm font-medium">Tenant ID:</span>
            <div className="text-xs font-mono bg-muted p-2 rounded">
              {session.tenant_id}
            </div>
          </div>
        )}

        {/* Browser Info */}
        {session.browser_info && Object.keys(session.browser_info).length > 0 && (
          <div className="space-y-1">
            <span className="text-sm font-medium">Browser Info:</span>
            <div className="text-xs bg-muted p-2 rounded">
              <pre>{JSON.stringify(session.browser_info, null, 2)}</pre>
            </div>
          </div>
        )}

        {/* User Data */}
        {session.user_data && Object.keys(session.user_data).length > 0 && (
          <div className="space-y-1">
            <span className="text-sm font-medium">User Data:</span>
            <div className="text-xs bg-muted p-2 rounded">
              <pre>{JSON.stringify(session.user_data, null, 2)}</pre>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}






