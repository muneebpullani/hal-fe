import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { FieldGroup, TextareaField } from '~/components/ui/field';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { Separator } from '~/components/ui/separator';
import { MessageSquare, Settings, Save } from 'lucide-react';
import { usePlayground } from '~/hooks/api/usePlayground';
import type { SystemPrompts } from '~/types/playground';

interface SystemPromptsConfigProps {
  onConfigUpdate?: (prompts: SystemPrompts) => void;
}

export function SystemPromptsConfig({ onConfigUpdate }: SystemPromptsConfigProps) {
  const { config, loading } = usePlayground();
  const [prompts, setPrompts] = useState<SystemPrompts>({
    base: config?.system_prompts?.base || '',
    context: config?.system_prompts?.context || '',
    guardrails: config?.system_prompts?.guardrails || '',
  });
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onConfigUpdate?.(prompts);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setPrompts({
      base: config?.system_prompts?.base || '',
      context: config?.system_prompts?.context || '',
      guardrails: config?.system_prompts?.guardrails || '',
    });
  };

  const hasChanges = 
    prompts.base !== (config?.system_prompts?.base || '') ||
    prompts.context !== (config?.system_prompts?.context || '') ||
    prompts.guardrails !== (config?.system_prompts?.guardrails || '');

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageSquare className="h-4 w-4" />
          System Prompts
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Current Configuration Status */}
        {config?.system_prompts && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Configuration Status:</span>
              <Badge variant="outline" className="text-green-600 border-green-600">
                Active
              </Badge>
            </div>
            <div className="text-xs text-muted-foreground">
              Custom prompts are currently applied to this session
            </div>
          </div>
        )}

        <Separator />

        {/* Prompt Configuration */}
        <FieldGroup title="Prompt Configuration" description="Customize how the agent behaves">
          <TextareaField
            label="Base System Prompt"
            description="The core personality and behavior of the agent"
            placeholder="You are a helpful AI assistant specialized in customer support..."
            value={prompts.base}
            onChange={(e) => setPrompts(prev => ({ ...prev, base: e.target.value }))}
            rows={4}
          />

          <TextareaField
            label="Context Prompt"
            description="Additional context about the current situation or domain"
            placeholder="You are helping users with their questions about our product..."
            value={prompts.context}
            onChange={(e) => setPrompts(prev => ({ ...prev, context: e.target.value }))}
            rows={3}
          />

          <TextareaField
            label="Guardrails Prompt"
            description="Safety guidelines and restrictions for the agent"
            placeholder="Always be polite and helpful. Do not provide medical or legal advice..."
            value={prompts.guardrails}
            onChange={(e) => setPrompts(prev => ({ ...prev, guardrails: e.target.value }))}
            rows={3}
          />
        </FieldGroup>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button 
            onClick={handleSave}
            disabled={!hasChanges || isSaving || loading}
            className="flex-1"
          >
            {isSaving ? (
              <>
                <Settings className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Apply Configuration
              </>
            )}
          </Button>
          
          {hasChanges && (
            <Button 
              variant="outline" 
              onClick={handleReset}
              disabled={isSaving || loading}
            >
              Reset
            </Button>
          )}
        </div>

        {/* Configuration Preview */}
        {(prompts.base || prompts.context || prompts.guardrails) && (
          <div className="mt-4 p-3 bg-muted/50 rounded-lg">
            <h4 className="text-sm font-medium mb-2">Configuration Preview</h4>
            <div className="space-y-2 text-xs">
              {prompts.base && (
                <div>
                  <span className="font-medium text-muted-foreground">Base:</span>
                  <p className="text-muted-foreground mt-1 line-clamp-2">
                    {prompts.base}
                  </p>
                </div>
              )}
              {prompts.context && (
                <div>
                  <span className="font-medium text-muted-foreground">Context:</span>
                  <p className="text-muted-foreground mt-1 line-clamp-2">
                    {prompts.context}
                  </p>
                </div>
              )}
              {prompts.guardrails && (
                <div>
                  <span className="font-medium text-muted-foreground">Guardrails:</span>
                  <p className="text-muted-foreground mt-1 line-clamp-2">
                    {prompts.guardrails}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}



