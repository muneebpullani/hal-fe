import { useQueryClient } from '@tanstack/react-query';
import { useInfiniteChatSnapshots } from './useChats';
import { useAuth } from '~/contexts/AuthContext';
import { useEffect, useRef } from 'react';

export function useRealtimeChats(params: Record<string, any>) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  console.log('🔍 useRealtimeChats called with params:', params);

  // TODO: Integrate with new FCM system when needed
  // This hook can be updated to use useMonitorFCM hook for dashboard notifications

  // Use existing infinite query
  return useInfiniteChatSnapshots(params);
}