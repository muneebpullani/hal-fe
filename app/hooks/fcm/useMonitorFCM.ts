import { useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

interface MonitorMessageEvent {
  detail: {
    chatId?: string;
    channelType?: string;
    platform?: string;
    messageData?: any;
    message?: string;
    title?: string;
    body?: string;
    type: string;
    payload: any;
    timestamp: number;
  };
}

interface UseMonitorFCMOptions {
  onMessage?: (messageData: any, chatId?: string, channelType?: string) => void;
  onTyping?: (isTyping: boolean, chatId?: string) => void;
  onChatFocus?: (chatId: string, channelType?: string) => void;
  onPlatformUpdate?: (platform: string, chatId?: string) => void;
  onNewChat?: (chatId: string, channelType: string, platform: string) => void;
}

/**
 * Hook for listening to monitor-specific FCM events
 * 
 * @param options - Event handlers for different monitor events
 * @returns Object with event handling utilities
 * 
 * @example
 * ```tsx
 * const Monitor = () => {
 *   const [chats, setChats] = useState([]);
 *   const [selectedChat, setSelectedChat] = useState(null);
 *   const [searchParams] = useSearchParams();
 *   const chatId = searchParams.get('chatId');
 * 
 *   useMonitorFCM({
 *     onMessage: (messageData, incomingChatId) => {
 *       if (!chatId || chatId === incomingChatId) {
 *         setChats(prev => updateChatMessages(prev, incomingChatId, messageData));
 *       }
 *     },
 *     onChatFocus: (incomingChatId, channelType) => {
 *       setSelectedChat({ chatId: incomingChatId, channelType });
 *     },
 *     onNewChat: (incomingChatId, channelType, platform) => {
 *       setChats(prev => [...prev, { chatId: incomingChatId, channelType, platform }]);
 *     }
 *   });
 * 
 *   return <div>Monitor UI</div>;
 * };
 * ```
 */
export const useMonitorFCM = (options: UseMonitorFCMOptions = {}) => {
  const [searchParams] = useSearchParams();
  const { onMessage, onTyping, onChatFocus, onPlatformUpdate, onNewChat } = options;

  const handleMonitorMessage = useCallback((event: MonitorMessageEvent) => {
    const { detail } = event;
    const { chatId, channelType, platform, messageData, message, type, payload } = detail;
    
    console.log('📊 useMonitorFCM: Received monitor message:', detail);
    
    try {
      // Parse message data if it's a string
      const parsedMessageData = typeof messageData === 'string' 
        ? JSON.parse(messageData) 
        : messageData;
      
      switch (type) {
        case 'MONITOR_MESSAGE':
          if (onMessage) {
            onMessage(parsedMessageData || message, chatId, channelType);
          }
          break;
          
        case 'TYPING_INDICATOR':
          if (onTyping) {
            onTyping(true, chatId);
            // Auto-stop typing after 3 seconds
            setTimeout(() => {
              onTyping(false, chatId);
            }, 3000);
          }
          break;
          
        case 'CHAT_FOCUS':
          if (onChatFocus && chatId) {
            onChatFocus(chatId, channelType);
          }
          break;
          
        case 'PLATFORM_UPDATE':
          if (onPlatformUpdate && platform) {
            onPlatformUpdate(platform, chatId);
          }
          break;
          
        case 'NEW_CHAT':
          if (onNewChat && chatId && channelType && platform) {
            onNewChat(chatId, channelType, platform);
          }
          break;
          
        default:
          console.log('🔔 useMonitorFCM: Unknown message type:', type);
      }
    } catch (error) {
      console.error('❌ useMonitorFCM: Error processing message:', error);
    }
  }, [onMessage, onTyping, onChatFocus, onPlatformUpdate, onNewChat]);

  useEffect(() => {
    console.log('🎧 useMonitorFCM: Setting up monitor event listeners');
    
    // Listen for monitor-specific events
    window.addEventListener('monitor-message', handleMonitorMessage);
    
    return () => {
      console.log('🔇 useMonitorFCM: Cleaning up monitor event listeners');
      window.removeEventListener('monitor-message', handleMonitorMessage);
    };
  }, [handleMonitorMessage]);

  return {
    currentChatId: searchParams.get('chatId'),
    currentChannelType: searchParams.get('channelType'),
    currentPlatform: searchParams.get('platform')
  };
};

export default useMonitorFCM;
