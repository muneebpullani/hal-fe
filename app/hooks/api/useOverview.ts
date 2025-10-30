/**
 * Overview Dashboard React Query Hooks
 * 
 * This module provides React Query hooks for overview dashboard data
 * including aggregated metrics, charts, and system health.
 */

import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../lib/api/client';

// Types for overview data
export interface OverviewMetrics {
  agents: {
    total: number;
    active: number;
    inactive: number;
  };
  platforms: {
    total: number;
    connected: number;
    disconnected: number;
    webchat_enabled: boolean;
    whatsapp_enabled: boolean;
    instagram_enabled: boolean;
    messenger_enabled: boolean;
  };
  messages: {
    total_today: number;
    conversations_started: number;
    conversations_resolved: number;
    resolution_rate: number;
  };
  system_health: {
    api_status: 'healthy' | 'degraded' | 'down';
    database_status: 'healthy' | 'degraded' | 'down';
    queue_status: 'healthy' | 'degraded' | 'down';
    overall_status: 'healthy' | 'degraded' | 'down';
  };
}

export interface ConversationTrend {
  date: string;
  conversations_started: number;
  conversations_resolved: number;
  resolution_rate: number;
}

export interface OverviewData {
  metrics: OverviewMetrics;
  conversation_trends: ConversationTrend[];
  last_updated: string;
}

// Query keys for React Query
export const overviewQueryKeys = {
  all: ['overview'] as const,
  metrics: () => [...overviewQueryKeys.all, 'metrics'] as const,
  trends: () => [...overviewQueryKeys.all, 'trends'] as const,
} as const;

/**
 * Hook to fetch overview metrics
 */
export function useOverviewMetrics() {
  return useQuery({
    queryKey: overviewQueryKeys.metrics(),
    queryFn: async (): Promise<OverviewMetrics> => {
      try {
        // Fetch all data in parallel
        const [agentsResponse, platformsResponse, webchatResponse, analyticsResponse] = await Promise.all([
          apiClient.get('/agents/'),
          apiClient.get('/platforms/'),
          apiClient.get('/web-chat/status'),
          apiClient.get('/analytics/summary')
        ]);

        // Process agents data
        const agents = agentsResponse || [];
        const agentsMetrics = {
          total: agents.length,
          active: agents.filter((agent: any) => agent.status === 'active').length,
          inactive: agents.filter((agent: any) => agent.status !== 'active').length,
        };

        // Process platforms data
        const platforms = platformsResponse?.platforms || [];
        const platformsMetrics = {
          total: platforms.length,
          connected: platforms.filter((p: any) => p.status === 'connected').length,
          disconnected: platforms.filter((p: any) => p.status !== 'connected').length,
          webchat_enabled: webchatResponse?.enabled || false,
          whatsapp_enabled: platforms.find((p: any) => p.type === 'whatsapp')?.enabled || false,
          instagram_enabled: platforms.find((p: any) => p.type === 'instagram')?.enabled || false,
          messenger_enabled: platforms.find((p: any) => p.type === 'messenger')?.enabled || false,
        };

        // Process messages data
        const analytics = analyticsResponse || {};
        const messagesMetrics = {
          total_today: analytics.total_started || 0,
          conversations_started: analytics.total_started || 0,
          conversations_resolved: analytics.total_resolved || 0,
          resolution_rate: analytics.resolution_rate || 0,
        };

        // Process system health (mock for now, monitoring endpoint has issues)
        const systemHealthMetrics = {
          api_status: 'healthy' as const,
          database_status: 'healthy' as const,
          queue_status: 'healthy' as const,
          overall_status: 'healthy' as const,
        };

        return {
          agents: agentsMetrics,
          platforms: platformsMetrics,
          messages: messagesMetrics,
          system_health: systemHealthMetrics,
        };
      } catch (error) {
        console.error('❌ useOverviewMetrics: API error:', error);
        throw error;
      }
    },
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });
}

/**
 * Hook to fetch conversation trends
 */
export function useConversationTrends() {
  return useQuery({
    queryKey: overviewQueryKeys.trends(),
    queryFn: async (): Promise<ConversationTrend[]> => {
      try {
        const analyticsResponse = await apiClient.get('/analytics/summary');
        const analytics = analyticsResponse || {};
        
        const dailyConversations = analytics.daily_conversations || [];
        const dailyResolved = analytics.daily_resolved || [];
        
        // Combine the data into trends
        const trends: ConversationTrend[] = dailyConversations.map((conv: any) => {
          const resolved = dailyResolved.find((r: any) => r.date === conv.date);
          const resolutionRate = conv.count > 0 ? (resolved?.count || 0) / conv.count : 0;
          
          return {
            date: conv.date,
            conversations_started: conv.count,
            conversations_resolved: resolved?.count || 0,
            resolution_rate: Math.round(resolutionRate * 100) / 100,
          };
        });
        
        return trends;
      } catch (error) {
        console.error('❌ useConversationTrends: API error:', error);
        throw error;
      }
    },
    staleTime: 60000, // 1 minute
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });
}

/**
 * Hook to fetch complete overview data
 */
export function useOverviewData() {
  const metricsQuery = useOverviewMetrics();
  const trendsQuery = useConversationTrends();
  
  return {
    metrics: metricsQuery.data,
    trends: trendsQuery.data,
    isLoading: metricsQuery.isLoading || trendsQuery.isLoading,
    error: metricsQuery.error || trendsQuery.error,
    refetch: () => {
      metricsQuery.refetch();
      trendsQuery.refetch();
    },
  };
}
