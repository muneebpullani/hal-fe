import { useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

interface WebchatMessageEvent {
  detail: {
    chatId?: string;
    channelType?: string;
    messageData?: any;
    message?: string;
    title?: string;
    body?: string;
    type: string;
    payload: any;
    timestamp: number;
  };
}

interface UseWebchatFCMOptions {
  onMessage?: (messageData: any, chatId?: string) => void;
  onTyping?: (isTyping: boolean, chatId?: string) => void;
  onAgentResponse?: (response: any, chatId?: string) => void;
  onChatFocus?: (chatId: string, channelType?: string) => void;
}

/**
 * Hook for listening to webchat-specific FCM events
 * 
 * @param options - Event handlers for different webchat events
 * @returns Object with event handling utilities
 * 
 * @example
 * ```tsx
 * const Webchat = () => {
 *   const [messages, setMessages] = useState([]);
 *   const [searchParams] = useSearchParams();
 *   const chatId = searchParams.get('chatId');
 * 
 *   useWebchatFCM({
 *     onMessage: (messageData, incomingChatId) => {
 *       if (!chatId || chatId === incomingChatId) {
 *         setMessages(prev => [...prev, messageData]);
 *       }
 *     },
 *     onTyping: (isTyping, incomingChatId) => {
 *       if (!chatId || chatId === incomingChatId) {
 *         setTyping(isTyping);
 *       }
 *     },
 *     onChatFocus: (incomingChatId) => {
 *       if (incomingChatId !== chatId) {
 *         navigate(`/webchat?chatId=${incomingChatId}`);
 *       }
 *     }
 *   });
 * 
 *   return <div>Webchat UI</div>;
 * };
 * ```
 */
export const useWebchatFCM = (options: UseWebchatFCMOptions = {}) => {
  const [searchParams] = useSearchParams();
  const { onMessage, onTyping, onAgentResponse, onChatFocus } = options;

  const handleWebchatMessage = useCallback((event: WebchatMessageEvent) => {
    const { detail } = event;
    const { chatId, channelType, messageData, message, type, payload } = detail;
    
    console.log('🎯 useWebchatFCM: Received webchat message:', detail);
    
    try {
      // Parse message data if it's a string
      const parsedMessageData = typeof messageData === 'string' 
        ? JSON.parse(messageData) 
        : messageData;
      
      switch (type) {
        case 'WEBCHAT_MESSAGE':
          if (onMessage) {
            onMessage(parsedMessageData || message, chatId);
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
          
        case 'AGENT_RESPONSE':
          if (onAgentResponse) {
            onAgentResponse(parsedMessageData || message, chatId);
          }
          break;
          
        case 'CHAT_FOCUS':
          if (onChatFocus && chatId) {
            onChatFocus(chatId, channelType);
          }
          break;
          
        default:
          console.log('🔔 useWebchatFCM: Unknown message type:', type);
      }
    } catch (error) {
      console.error('❌ useWebchatFCM: Error processing message:', error);
    }
  }, [onMessage, onTyping, onAgentResponse, onChatFocus]);

  useEffect(() => {
    console.log('🎧 useWebchatFCM: Setting up webchat event listeners');
    
    // Listen for webchat-specific events
    window.addEventListener('webchat-message', handleWebchatMessage);
    
    return () => {
      console.log('🔇 useWebchatFCM: Cleaning up webchat event listeners');
      window.removeEventListener('webchat-message', handleWebchatMessage);
    };
  }, [handleWebchatMessage]);

  return {
    currentChatId: searchParams.get('chatId'),
    currentChannelType: searchParams.get('channelType')
  };
};

export default useWebchatFCM;
