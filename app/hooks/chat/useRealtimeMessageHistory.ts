import { useQueryClient } from '@tanstack/react-query';
import { useMessageHistory } from './useMessageHistory';
import { useAuth } from '~/contexts/AuthContext';
import { useRef } from 'react';

export function useRealtimeMessageHistory(chatId: string | null) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  console.log('🔍 useRealtimeMessageHistory called with chatId:', chatId);

  // TODO: Integrate with new FCM system when needed
  // This hook can be updated to use useMonitorFCM hook for dashboard notifications

  // Use existing message history query
  return useMessageHistory(chatId);
}