import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { FieldGroup, SelectField, ConfigBadge } from '~/components/ui/field';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { Separator } from '~/components/ui/separator';
import { Bot, Settings, Zap } from 'lucide-react';
import { usePlayground } from '~/hooks/api/usePlayground';

interface ModelConfigProps {
  onAgentUpdate?: (agentId: string, version: string) => void;
}

export function ModelConfig({ onAgentUpdate }: ModelConfigProps) {
  const { session, loading } = usePlayground();
  const [agentId, setAgentId] = useState('');
  const [version, setVersion] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleUpdateAgent = async () => {
    if (!agentId || !version) return;
    
    setIsUpdating(true);
    try {
      await onAgentUpdate?.(agentId, version);
    } finally {
      setIsUpdating(false);
    }
  };

  const agentOptions = [
    { value: 'gpt-4', label: 'GPT-4' },
    { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
    { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
    { value: 'claude-3-opus', label: 'Claude 3 Opus' },
    { value: 'claude-3-sonnet', label: 'Claude 3 Sonnet' },
  ];

  const versionOptions = [
    { value: 'latest', label: 'Latest' },
    { value: 'v1.0', label: 'v1.0' },
    { value: 'v1.1', label: 'v1.1' },
    { value: 'v2.0', label: 'v2.0' },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bot className="h-4 w-4" />
          Model
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Model Display */}
        {session?.selected_agent_id && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Current Model:</span>
              <ConfigBadge label="Agent" value={session.selected_agent_id} />
              {session.selected_version && (
                <ConfigBadge label="Version" value={session.selected_version} />
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              <ConfigBadge label="text.format" value="text" variant="outline" />
              <ConfigBadge label="effort" value="medium" variant="outline" />
              <ConfigBadge label="verbosity" value="medium" variant="outline" />
              <ConfigBadge label="summary" value="auto" variant="outline" />
              <ConfigBadge label="store" value="true" variant="outline" />
            </div>
          </div>
        )}

        <Separator />

        {/* Model Selection */}
        <FieldGroup title="Agent Configuration">
          <SelectField
            label="Agent"
            description="Select the AI agent to use for this session"
            placeholder="Choose an agent..."
            value={agentId}
            onValueChange={setAgentId}
            options={agentOptions}
          />
          
          <SelectField
            label="Version"
            description="Select the agent version"
            placeholder="Choose a version..."
            value={version}
            onValueChange={setVersion}
            options={versionOptions}
          />
          
          <Button 
            onClick={handleUpdateAgent}
            disabled={!agentId || !version || isUpdating || loading}
            className="w-full"
          >
            {isUpdating ? (
              <>
                <Settings className="h-4 w-4 mr-2 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Update Agent
              </>
            )}
          </Button>
        </FieldGroup>

        {/* Model Capabilities */}
        <FieldGroup title="Model Capabilities" description="Configure how the model behaves">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="text-xs font-medium">Response Format</label>
              <Badge variant="outline" className="w-full justify-center">
                Text
              </Badge>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium">Effort Level</label>
              <Badge variant="outline" className="w-full justify-center">
                Medium
              </Badge>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium">Verbosity</label>
              <Badge variant="outline" className="w-full justify-center">
                Medium
              </Badge>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium">Summary</label>
              <Badge variant="outline" className="w-full justify-center">
                Auto
              </Badge>
            </div>
          </div>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}



