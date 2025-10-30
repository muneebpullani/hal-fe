import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface NavigationState {
  fromNotification?: boolean;
  messageData?: any;
  messageType?: string;
  timestamp?: number;
  shouldFocus?: boolean;
}

/**
 * Hook to handle navigation state from FCM notifications
 * 
 * Usage in components:
 * ```tsx
 * const Monitor = () => {
 *   useNavigationState({
 *     onNotificationReceived: (state) => {
 *       const { channelType, chatId, shouldFocus } = state.messageData || {};
 *       if (shouldFocus) {
 *         focusChat(channelType, chatId);
 *       }
 *     }
 *   });
 *   
 */

export const useNavigationState = (options: {
  onNotificationReceived?: (state: NavigationState) => void;
  clearStateOnMount?: boolean;
}) => {
  const location = useLocation();
  const { onNotificationReceived, clearStateOnMount = true } = options;

  useEffect(() => {
    const state = location.state as NavigationState;
    
    if (state?.fromNotification && onNotificationReceived) {
      console.log('🧭 useNavigationState: Processing notification state:', state);
      
      // Call the handler with the navigation state
      onNotificationReceived(state);
      
      // Clear the state to prevent re-triggering on refresh
      if (clearStateOnMount) {
        console.log('🧭 useNavigationState: Clearing navigation state');
        window.history.replaceState({}, document.title);
      }
    }
  }, [location.state, onNotificationReceived, clearStateOnMount]);

  return location.state as NavigationState;
};

/**
 * Hook specifically for chat/monitor components that need to focus specific chats
 */
export const useChatFocus = (options: {
  onChatFocus?: (channelType: string, chatId: string) => void;
  onAgentFocus?: (agentId: string) => void;
}) => {
  const { onChatFocus, onAgentFocus } = options;
  
  useNavigationState({
    onNotificationReceived: (state) => {
      const { messageData, shouldFocus } = state;
      
      if (!shouldFocus || !messageData) return;
      
      const { channelType, chatId, agentId } = messageData;
      
      if (channelType && chatId && onChatFocus) {
        console.log('🎯 useChatFocus: Focusing chat:', { channelType, chatId });
        onChatFocus(channelType, chatId);
      }
      
      if (agentId && onAgentFocus) {
        console.log('🎯 useChatFocus: Focusing agent:', { agentId });
        onAgentFocus(agentId);
      }
    }
  });
};

/**
 * Hook for playground components that need to focus specific agents
 */
export const usePlaygroundFocus = (options: {
  onAgentFocus?: (agentId: string) => void;
  onSessionFocus?: (sessionId: string) => void;
}) => {
  const { onAgentFocus, onSessionFocus } = options;
  
  useNavigationState({
    onNotificationReceived: (state) => {
      const { messageData, shouldFocus } = state;
      
      if (!shouldFocus || !messageData) return;
      
      const { agentId, sessionId } = messageData;
      
      if (agentId && onAgentFocus) {
        console.log('🎮 usePlaygroundFocus: Focusing agent:', { agentId });
        onAgentFocus(agentId);
      }
      
      if (sessionId && onSessionFocus) {
        console.log('🎮 usePlaygroundFocus: Focusing session:', { sessionId });
        onSessionFocus(sessionId);
      }
    }
  });
};
