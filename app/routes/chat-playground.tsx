import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { Combobox, type ComboboxOption } from '~/components/ui/combobox';
import { ScrollArea } from '~/components/ui/scroll-area';
import { MessageSquare, Clock, Zap } from 'lucide-react';
import { usePlayground } from '~/hooks/api/usePlayground';
import { useAgents } from '~/hooks/api/useAgents';
import { useFCMEvent } from '~/hooks/fcm/useFCMEvent';
import { FCM_EVENTS } from '~/constants/fcm';
import { PlaygroundSidePanel } from '~/components/playground/PlaygroundSidePanel';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('CHAT_PLAYGROUND');
import { PlaygroundChatWindow } from '~/components/playground/PlaygroundChatWindow';
import type { SystemPrompts } from '~/types/playground';

export default function ChatPlayground() {
  const { session, loading, error, setConfig, updateAgent } = usePlayground();
  const { data: agents } = useAgents();
  const [isSaving, setIsSaving] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  // FCM integration for real-time updates using new event system
  const handleAgentResponse = useCallback((payload: any) => {
    console.log('📨 Playground: Received agent response:', payload);
    const currentAgentId = session?.selected_agent_id;
    if (!currentAgentId || currentAgentId === payload.agentId) {
      setMessages(prev => [...prev, payload]);
    }
  }, [session?.selected_agent_id]);

  const handleAgentError = useCallback((payload: any) => {
    console.log('❌ Playground: Agent error:', payload);
    const currentAgentId = session?.selected_agent_id;
    if (!currentAgentId || currentAgentId === payload.agentId) {
      // Handle error display
      console.error('Agent error:', payload.error);
    }
  }, [session?.selected_agent_id]);

  const handleAgentThinking = useCallback((payload: any) => {
    console.log('🤔 Playground: Agent thinking:', payload);
    const currentAgentId = session?.selected_agent_id;
    if (!currentAgentId || currentAgentId === payload.agentId) {
      setIsTyping(true);
    }
  }, [session?.selected_agent_id]);

  const handleAgentCompleted = useCallback((payload: any) => {
    console.log('✅ Playground: Agent completed:', payload);
    const currentAgentId = session?.selected_agent_id;
    if (!currentAgentId || currentAgentId === payload.agentId) {
      setIsTyping(false);
    }
  }, [session?.selected_agent_id]);

  // Listen to playground FCM events
  useFCMEvent(FCM_EVENTS.PLAYGROUND.AGENT_RESPONSE, handleAgentResponse, [handleAgentResponse]);
  useFCMEvent(FCM_EVENTS.PLAYGROUND.AGENT_ERROR, handleAgentError, [handleAgentError]);
  useFCMEvent(FCM_EVENTS.PLAYGROUND.AGENT_THINKING, handleAgentThinking, [handleAgentThinking]);
  useFCMEvent(FCM_EVENTS.PLAYGROUND.AGENT_COMPLETED, handleAgentCompleted, [handleAgentCompleted]);

  const handleAgentUpdate = async (agentId: string, version: string) => {
    try {
      await updateAgent(agentId, version);
    } catch (err) {
      console.error('Failed to update agent:', err);
    }
  };

  const handleConfigUpdate = async (prompts: SystemPrompts) => {
    setIsSaving(true);
    try {
      await setConfig({ system_prompts: prompts });
    } catch (err) {
      console.error('Failed to update config:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExtendSession = async () => {
    try {
      const { extendSession } = usePlayground();
      await extendSession();
    } catch (err) {
      console.error('Failed to extend session:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="h-4 w-4 text-primary-foreground" />
          </div>
          <h2 className="text-lg font-semibold mb-2">Loading Playground...</h2>
          <p className="text-sm text-muted-foreground">Setting up your testing environment</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="h-4 w-4 text-red-600" />
          </div>
          <h2 className="text-lg font-semibold mb-2">Error Loading Playground</h2>
          <p className="text-sm text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 h-[calc(100vh-5rem)] flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0">
        <div className="flex items-center justify-between">
          {/* Agent Selection */}
          <div className="flex items-center gap-2">
            <Combobox
              options={agents?.map((agent: any) => ({
                value: agent.agent_id,
                label: agent.name
              })) || []}
              value={session?.selected_agent_id || ''}
              onValueChange={(agentId) => handleAgentUpdate(agentId, 'latest')}
              placeholder="Select agent..."
              searchPlaceholder="Search agents..."
              emptyText="No agent found."
              disabled={loading}
              triggerClassName="h-9 bg-white border-0 rounded-lg text-base font-medium hover:bg-gray-100 transition-colors shadow-sm px-3 py-2"
              contentClassName="w-[300px]"
            />
          </div>
          
          <div className="flex items-center gap-2">
            {session && (
              <Badge variant="outline" className="text-xs">
                <Clock className="h-3 w-3 mr-1" />
                Session Active
              </Badge>
            )}
            <Button 
              size="sm" 
              variant="outline"
              onClick={handleExtendSession}
              disabled={loading}
            >
              <Zap className="h-3 w-3 mr-1" />
              Extend Session
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content - Half Width Layout */}
      <div className="flex-1 flex overflow-hidden border rounded-lg">
        {/* Left Side Panel - Configuration (50% width) */}
        <div className="w-1/2 border-r flex-shrink-0">
          <PlaygroundSidePanel 
            onAgentUpdate={handleAgentUpdate}
            onConfigUpdate={handleConfigUpdate}
          />
        </div>

        {/* Right Side - Chat Window (50% width) */}
        <div className="w-1/2 flex-shrink-0">
          <PlaygroundChatWindow />
        </div>
      </div>
    </div>
  );
}