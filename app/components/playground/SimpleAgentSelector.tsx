import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { Combobox, type ComboboxOption } from '~/components/ui/combobox';
import { Bot, Settings, Zap, CheckCircle2 } from 'lucide-react';
import { usePlayground } from '~/hooks/api/usePlayground';
import { useAgents } from '~/hooks/api/useAgents';

interface SimpleAgentSelectorProps {
  onAgentUpdate?: (agentId: string, version: string) => void;
}

export function SimpleAgentSelector({ onAgentUpdate }: SimpleAgentSelectorProps) {
  const { session, loading } = usePlayground();
  const { data: agents } = useAgents();
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  // Set initial agent if session already has one
  useEffect(() => {
    if (session?.selected_agent_id && !selectedAgentId) {
      setSelectedAgentId(session.selected_agent_id);
    }
  }, [session?.selected_agent_id, selectedAgentId]);

  const handleAgentChange = async (agentId: string) => {
    if (!agentId) return;
    
    setSelectedAgentId(agentId);
    setIsUpdating(true);
    
    try {
      console.log('🎮 Updating agent to:', agentId);
      await onAgentUpdate?.(agentId, 'latest');
      console.log('✅ Agent updated successfully');
    } catch (error) {
      console.error('❌ Failed to update agent:', error);
      // Revert selection on error
      setSelectedAgentId(session?.selected_agent_id || '');
    } finally {
      setIsUpdating(false);
    }
  };

  const getAgentName = (agentId: string) => {
    const agent = agents?.find((a: any) => a.agent_id === agentId);
    return agent?.name || agentId;
  };

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <Bot className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">AI Agent</h3>
              <p className="text-xs text-muted-foreground">
                {session?.selected_agent_id 
                  ? `Using: ${getAgentName(session.selected_agent_id)}`
                  : 'No agent selected'
                }
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {session?.selected_agent_id && (
              <Badge variant="default" className="text-xs">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Active
              </Badge>
            )}
            
            <Combobox
              options={agents?.map((agent: any) => ({
                value: agent.agent_id,
                label: agent.name
              })) || []}
              value={selectedAgentId}
              onValueChange={handleAgentChange}
              placeholder="Select Agent..."
              searchPlaceholder="Search agents..."
              emptyText="No agent found."
              disabled={isUpdating || loading}
              triggerClassName="w-48"
              contentClassName="w-48"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}




