/**
 * Example: Playground Component with New FCM Event System
 */

import React, { useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useFCMEvent, useFCMFeature } from '~/hooks/fcm';
import { FCM_EVENTS, FCM_FEATURE_WILDCARDS } from '~/constants/fcm';
import type { 
  PlaygroundAgentResponsePayload,
  PlaygroundStreamPayload 
} from '~/types/fcm';

export function PlaygroundWithNewFCM() {
  const [searchParams] = useSearchParams();
  const agentId = searchParams.get('agentId');
  
  const [response, setResponse] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState('');

  // Listen to agent response
  useFCMEvent<PlaygroundAgentResponsePayload>(
    FCM_EVENTS.PLAYGROUND.AGENT_RESPONSE,
    useCallback((payload) => {
      if (!agentId || payload.agentId === agentId) {
        console.log('🤖 Agent response:', payload);
        
        setResponse(payload.response.text);
        setIsStreaming(false);
      }
    }, [agentId])
  );

  // Listen to all streaming events using feature wildcard
  useFCMFeature(
    FCM_FEATURE_WILDCARDS.PLAYGROUND_STREAM,
    useCallback((payload) => {
      if (!agentId || payload.agentId === agentId) {
        console.log('📡 Stream event:', payload._action);
        
        switch (payload._action) {
          case 'started':
            setIsStreaming(true);
            setStreamedText('');
            break;
          
          case 'chunk':
            const streamPayload = payload as any as PlaygroundStreamPayload;
            setStreamedText(prev => prev + streamPayload.chunk.text);
            break;
          
          case 'ended':
            setIsStreaming(false);
            setResponse(streamedText);
            break;
        }
      }
    }, [agentId, streamedText])
  );

  return (
    <div className="playground-container">
      <h2>Agent Playground</h2>
      
      {isStreaming && (
        <div className="streaming-response">
          <div className="typing-animation">●●●</div>
          <div>{streamedText}</div>
        </div>
      )}
      
      {!isStreaming && response && (
        <div className="agent-response">
          {response}
        </div>
      )}
    </div>
  );
}

export default PlaygroundWithNewFCM;

