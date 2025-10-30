import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Badge } from '~/components/ui/badge';
import { useWebChatStats } from '~/hooks/chat/useWebChatMessageHistory';
import { Users, MessageCircle, TrendingUp, Clock } from 'lucide-react';

interface WebChatStatsProps {
  className?: string;
}

export function WebChatStats({ className = '' }: WebChatStatsProps) {
  const { data, isLoading, error } = useWebChatStats();

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Web Chat Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground text-sm">Loading statistics...</div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Web Chat Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-destructive text-sm">Failed to load statistics</div>
        </CardContent>
      </Card>
    );
  }

  if (!data?.data) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Web Chat Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-muted-foreground text-sm">No statistics available</div>
        </CardContent>
      </Card>
    );
  }

  const stats = data.data;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Web Chat Statistics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-muted rounded-lg">
            <div className="text-2xl font-bold">{stats.total_sessions}</div>
            <div className="text-sm text-muted-foreground">Total Sessions</div>
          </div>
          <div className="text-center p-3 bg-muted rounded-lg">
            <div className="text-2xl font-bold">{stats.total_messages}</div>
            <div className="text-sm text-muted-foreground">Total Messages</div>
          </div>
        </div>

        {/* Guest Sessions */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Guest Sessions</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 bg-blue-50 rounded">
              <div className="text-lg font-semibold text-blue-600">{stats.guest_sessions.count}</div>
              <div className="text-xs text-blue-600">Sessions</div>
            </div>
            <div className="p-2 bg-green-50 rounded">
              <div className="text-lg font-semibold text-green-600">{stats.guest_sessions.total_messages}</div>
              <div className="text-xs text-green-600">Messages</div>
            </div>
            <div className="p-2 bg-purple-50 rounded">
              <div className="text-lg font-semibold text-purple-600">
                {Math.round(stats.guest_sessions.avg_messages)}
              </div>
              <div className="text-xs text-purple-600">Avg/User</div>
            </div>
          </div>
        </div>

        {/* Registered Sessions */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Registered Sessions</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 bg-blue-50 rounded">
              <div className="text-lg font-semibold text-blue-600">{stats.registered_sessions.count}</div>
              <div className="text-xs text-blue-600">Sessions</div>
            </div>
            <div className="p-2 bg-green-50 rounded">
              <div className="text-lg font-semibold text-green-600">{stats.registered_sessions.total_messages}</div>
              <div className="text-xs text-green-600">Messages</div>
            </div>
            <div className="p-2 bg-purple-50 rounded">
              <div className="text-lg font-semibold text-purple-600">
                {Math.round(stats.registered_sessions.avg_messages)}
              </div>
              <div className="text-xs text-purple-600">Avg/User</div>
            </div>
          </div>
        </div>

        {/* Last Updated */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          <span>Last updated: {new Date(stats.timestamp * 1000).toLocaleString()}</span>
        </div>
      </CardContent>
    </Card>
  );
}






