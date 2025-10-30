/**
 * Example: Webchat Component with New FCM Event System
 * 
 * Demonstrates how to use the new hierarchical FCM events
 */

import React, { useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useFCMEvent, useFCMEvents } from '~/hooks/fcm';
import { FCM_EVENTS } from '~/constants/fcm';
import type { 
  WebchatMessagePayload, 
  WebchatTypingPayload,
  WebchatSessionPayload 
} from '~/types/fcm';

export function WebchatWithNewFCM() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const chatId = searchParams.get('chatId');
  const [messages, setMessages] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  // ============================================
  // OPTION 1: Individual event listeners
  // ============================================
  
  // Listen to message received event
  useFCMEvent<WebchatMessagePayload>(
    FCM_EVENTS.WEBCHAT.MESSAGE_RECEIVED,
    useCallback((payload) => {
      console.log('📨 New message:', payload);
      
      // Only handle if it's for current chat or no chat is selected
      if (!chatId || payload.chatId === chatId) {
        setMessages(prev => [...prev, {
          id: payload.message.id,
          text: payload.message.text,
          type: payload.message.type,
          sender: payload.sender,
          timestamp: payload.timestamp,
        }]);
      }
    }, [chatId])
  );

  // Listen to typing events
  useFCMEvent<WebchatTypingPayload>(
    FCM_EVENTS.WEBCHAT.TYPING_STARTED,
    useCallback((payload) => {
      if (!chatId || payload.chatId === chatId) {
        setIsTyping(true);
        console.log(`👤 ${payload.userName} is typing...`);
      }
    }, [chatId])
  );

  useFCMEvent<WebchatTypingPayload>(
    FCM_EVENTS.WEBCHAT.TYPING_STOPPED,
    useCallback((payload) => {
      if (!chatId || payload.chatId === chatId) {
        setIsTyping(false);
      }
    }, [chatId])
  );

  // ============================================
  // OPTION 2: Multiple events at once
  // ============================================
  
  useFCMEvents({
    // Session events
    [FCM_EVENTS.WEBCHAT.SESSION_STARTED]: (payload: WebchatSessionPayload) => {
      console.log('🎬 Session started:', payload.sessionId);
      // Handle session start
    },
    
    [FCM_EVENTS.WEBCHAT.SESSION_ENDED]: (payload: WebchatSessionPayload) => {
      console.log('🛑 Session ended:', payload.sessionId);
      // Handle session end
    },
    
    // Handoff events
    [FCM_EVENTS.WEBCHAT.HANDOFF_REQUESTED]: (payload) => {
      console.log('🤝 Handoff requested');
      // Show handoff notification
    },
    
    [FCM_EVENTS.WEBCHAT.HANDOFF_COMPLETED]: (payload) => {
      console.log('✅ Handoff completed');
      // Update UI
    },
  });

  return (
    <div className="webchat-container">
      <h2>Webchat</h2>
      
      {isTyping && (
        <div className="typing-indicator">Someone is typing...</div>
      )}
      
      <div className="messages">
        {messages.map(msg => (
          <div key={msg.id} className="message">
            <strong>{msg.sender.name}:</strong> {msg.text}
          </div>
        ))}
      </div>
    </div>
  );
}

export default WebchatWithNewFCM;

