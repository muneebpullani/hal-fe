import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { Separator } from '~/components/ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/components/ui/collapsible';
import { 
  Bot, 
  MessageSquare, 
  Settings, 
  ChevronDown, 
  ChevronRight, 
  Save, 
  Zap,
  Database,
  Wrench,
  CheckCircle2,
  Eye
} from 'lucide-react';
import { usePlayground } from '~/hooks/api/usePlayground';
import { useAgents, useAgent } from '~/hooks/api/useAgents';
import { useDataSources } from '~/hooks/api/useDataSources';
import type { SystemPrompts } from '~/types/playground';

interface CompactConfigPanelProps {
  onAgentUpdate?: (agentId: string, version: string) => void;
  onConfigUpdate?: (prompts: SystemPrompts) => void;
}

export function CompactConfigPanel({ onAgentUpdate, onConfigUpdate }: CompactConfigPanelProps) {
  const { session, config, loading } = usePlayground();
  const { data: agents } = useAgents();
  const { data: dataSources } = useDataSources();
  
  // Debug logging
  console.log('🎮 CompactConfigPanel - Agents loaded:', agents);
  console.log('🎮 CompactConfigPanel - Session:', session);
  console.log('🎮 CompactConfigPanel - Config:', config);
  
  // Collapsible states
  const [agentExpanded, setAgentExpanded] = useState(true);
  const [promptsExpanded, setPromptsExpanded] = useState(true);
  const [toolsExpanded, setToolsExpanded] = useState(true);
  
  // Form states
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [prompts, setPrompts] = useState<SystemPrompts>({
    base: config?.system_prompts?.base || '',
    context: config?.system_prompts?.context || '',
    guardrails: config?.system_prompts?.guardrails || '',
  });
  const [isSaving, setIsSaving] = useState(false);
  
  // Tools and data sources state
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [selectedDataSources, setSelectedDataSources] = useState<string[]>([]);

  // Fetch agent details when agent is selected
  const { data: selectedAgent } = useAgent(selectedAgentId);

  // Load agent configuration when agent is selected
  useEffect(() => {
    if (selectedAgent?.version) {
      console.log('Selected agent data:', selectedAgent);
      const agentPrompts = selectedAgent.version.system_prompts;
      if (agentPrompts) {
        setPrompts({
          base: agentPrompts.base || '',
          context: '', // Agent config doesn't have context field
          guardrails: agentPrompts.guardrails || '',
        });
        // Auto-expand prompts section when agent config is loaded
        setPromptsExpanded(true);
      }
      
      // Load tools and data sources from agent
      const agentTools = selectedAgent.version.toolsets?.map((toolset: any) => toolset.id) || [];
      const agentDataSources = selectedAgent.version.data_sources?.map((ds: any) => ds.id) || [];
      
      setSelectedTools(agentTools);
      setSelectedDataSources(agentDataSources);
    }
  }, [selectedAgent]);

  const handleSaveConfig = async () => {
    setIsSaving(true);
    try {
      // Create config with prompts, tools, and data sources
      const config = {
        ...prompts,
        toolsets: selectedTools,
        data_sources: selectedDataSources,
      };
      await onConfigUpdate?.(config);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateAgent = async () => {
    if (!selectedAgentId) return;
    
    console.log('🎮 Updating agent:', selectedAgentId);
    try {
      await onAgentUpdate?.(selectedAgentId, 'latest'); // Use 'latest' as default version
      console.log('✅ Agent updated successfully');
    } catch (error) {
      console.error('❌ Failed to update agent:', error);
    }
  };

  const handleToolToggle = (toolId: string) => {
    setSelectedTools(prev => 
      prev.includes(toolId) 
        ? prev.filter(id => id !== toolId)
        : [...prev, toolId]
    );
  };

  const handleDataSourceToggle = (dataSourceId: string) => {
    setSelectedDataSources(prev => 
      prev.includes(dataSourceId) 
        ? prev.filter(id => id !== dataSourceId)
        : [...prev, dataSourceId]
    );
  };


  const hasConfigChanges = 
    prompts.base !== (config?.system_prompts?.base || '') ||
    prompts.context !== (config?.system_prompts?.context || '') ||
    prompts.guardrails !== (config?.system_prompts?.guardrails || '') ||
    JSON.stringify(selectedTools.sort()) !== JSON.stringify((config?.toolsets || []).sort()) ||
    JSON.stringify(selectedDataSources.sort()) !== JSON.stringify((config?.data_sources || []).sort());

  return (
    <div className="space-y-3">

      {/* Agent Selection - Collapsible */}
      <Collapsible open={agentExpanded} onOpenChange={setAgentExpanded}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="pb-2 cursor-pointer hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Bot className="h-4 w-4" />
                  Agent & Model
                </CardTitle>
                {agentExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-3">
              {/* Current Agent Display */}
              {session?.selected_agent_id && (
                <div className="p-2 bg-muted/30 rounded-md">
                  <div className="text-xs text-muted-foreground mb-1">Current</div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {session.selected_agent_id}
                    </Badge>
                    {session.selected_version && (
                      <Badge variant="outline" className="text-xs">
                        {session.selected_version}
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {/* Agent Selection */}
              <div className="space-y-2">
                <select 
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                  className="w-full text-xs p-2 border rounded-md bg-background"
                >
                  <option value="">Select Agent...</option>
                  {agents?.map((agent: any) => (
                    <option key={agent.agent_id} value={agent.agent_id}>
                      {agent.name}
                    </option>
                  ))}
                </select>
                
                <Button 
                  size="sm" 
                  onClick={handleUpdateAgent}
                  disabled={!selectedAgentId || loading}
                  className="w-full text-xs"
                >
                  <Zap className="h-3 w-3 mr-1" />
                  Update Agent
                </Button>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* System Prompts - Collapsible */}
      <Collapsible open={promptsExpanded} onOpenChange={setPromptsExpanded}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="pb-2 cursor-pointer hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <MessageSquare className="h-4 w-4" />
                  System Prompts
                  {hasConfigChanges && (
                    <Badge variant="outline" className="text-xs text-orange-600 border-orange-600">
                      Modified
                    </Badge>
                  )}
                </CardTitle>
                {promptsExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-3">
              {/* Quick Prompt Templates */}
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-xs"
                  onClick={() => setPrompts(prev => ({ 
                    ...prev, 
                    base: "You are a helpful AI assistant. Be concise and professional." 
                  }))}
                >
                  Professional
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="text-xs"
                  onClick={() => setPrompts(prev => ({ 
                    ...prev, 
                    base: "You are a friendly AI assistant. Be warm and conversational." 
                  }))}
                >
                  Friendly
                </Button>
              </div>

              {/* Prompt Fields */}
              <div className="space-y-2">
                <div>
                  <label className="text-xs font-medium">Base Prompt</label>
                  <textarea
                    value={prompts.base}
                    onChange={(e) => setPrompts(prev => ({ ...prev, base: e.target.value }))}
                    placeholder="Core personality and behavior..."
                    className="w-full text-xs p-2 border rounded-md bg-background resize-none"
                    rows={2}
                  />
                </div>
                
                <div>
                  <label className="text-xs font-medium">Context</label>
                  <textarea
                    value={prompts.context}
                    onChange={(e) => setPrompts(prev => ({ ...prev, context: e.target.value }))}
                    placeholder="Additional context..."
                    className="w-full text-xs p-2 border rounded-md bg-background resize-none"
                    rows={2}
                  />
                </div>
                
                <div>
                  <label className="text-xs font-medium">Guardrails</label>
                  <textarea
                    value={prompts.guardrails}
                    onChange={(e) => setPrompts(prev => ({ ...prev, guardrails: e.target.value }))}
                    placeholder="Safety guidelines..."
                    className="w-full text-xs p-2 border rounded-md bg-background resize-none"
                    rows={2}
                  />
                </div>
              </div>

              {/* Save Button */}
              <Button 
                size="sm" 
                onClick={handleSaveConfig}
                disabled={!hasConfigChanges || isSaving || loading}
                className="w-full text-xs"
              >
                {isSaving ? (
                  <>
                    <Settings className="h-3 w-3 mr-1 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-3 w-3 mr-1" />
                    Apply Prompts
                  </>
                )}
              </Button>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Tools & Data Sources - Read-Only Display */}
      <Collapsible open={toolsExpanded} onOpenChange={setToolsExpanded}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="pb-2 cursor-pointer hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Wrench className="h-4 w-4" />
                  Tools & Data Sources
                  <Badge variant="outline" className="text-xs text-green-600 border-green-600">
                    Editable
                  </Badge>
                </CardTitle>
                {toolsExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="pt-0 space-y-3">
              {/* Available Tools */}
              <div>
                <label className="text-xs font-medium mb-2 block">Available Tools</label>
                <div className="space-y-1">
                  {selectedAgent?.version?.toolsets?.map((toolset: any) => {
                    console.log('Toolset data:', toolset);
                    const isSelected = selectedTools.includes(toolset.id);
                    return (
                      <div key={toolset.id} className="flex items-center gap-2 p-2 bg-muted/30 rounded-md cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => handleToolToggle(toolset.id)}>
                        <input 
                          type="checkbox" 
                          checked={isSelected}
                          onChange={() => handleToolToggle(toolset.id)}
                          className="h-3 w-3"
                        />
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-xs font-medium">{toolset.id}</span>
                        <Badge variant="outline" className="text-xs ml-auto">
                          {toolset.tools?.length || 0} tools
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Available Data Sources */}
              <div>
                <label className="text-xs font-medium mb-2 block">Available Data Sources</label>
                <div className="space-y-1">
                  {selectedAgent?.version?.data_sources?.map((ds: any) => {
                    console.log('Data source data:', ds);
                    const isSelected = selectedDataSources.includes(ds.id);
                    return (
                      <div key={ds.id} className="flex items-center gap-2 p-2 bg-muted/30 rounded-md cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => handleDataSourceToggle(ds.id)}>
                        <input 
                          type="checkbox" 
                          checked={isSelected}
                          onChange={() => handleDataSourceToggle(ds.id)}
                          className="h-3 w-3"
                        />
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-xs font-medium">{ds.name}</span>
                        <Badge variant="outline" className="text-xs ml-auto">
                          {ds.type || 'table'}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* No Configuration Message */}
              {(!selectedAgent?.version?.toolsets?.length && !selectedAgent?.version?.data_sources?.length) && (
                <div className="text-center py-4">
                  <Database className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">
                    No tools or data sources configured for this agent
                  </p>
                </div>
              )}

              {/* Apply Tools & Data Sources Button */}
              <Button 
                size="sm" 
                onClick={handleSaveConfig}
                disabled={isSaving || loading}
                className="w-full text-xs"
              >
                {isSaving ? (
                  <>
                    <Settings className="h-3 w-3 mr-1 animate-spin" />
                    Applying...
                  </>
                ) : (
                  <>
                    <Save className="h-3 w-3 mr-1" />
                    Apply Tools & Data Sources
                  </>
                )}
              </Button>

              {/* Info Message */}
              <div className="p-2 bg-green-50 border border-green-200 rounded-md">
                <div className="flex items-center gap-2">
                  <Wrench className="h-3 w-3 text-green-600" />
                  <p className="text-xs text-green-700">
                    Select tools and data sources to test different configurations in the playground. 
                    Changes only affect this session, not the original agent.
                  </p>
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Configuration Status */}
      {config && (
        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Configuration Applied</span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Custom settings are active for this session
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
