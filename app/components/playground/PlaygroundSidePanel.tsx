import { useState, useEffect } from 'react';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { Textarea } from '~/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select';
import { ScrollArea } from '~/components/ui/scroll-area';
import { Combobox, type ComboboxOption } from '~/components/ui/combobox';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '~/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '~/components/ui/popover';
import { MessageSquare, Save, Wrench, Database, Cpu, Plus, X } from 'lucide-react';
import { cn } from '~/lib/utils';
import { usePlayground } from '~/hooks/api/usePlayground';
import { useAgent } from '~/hooks/api/useAgents';
import { useDataSources } from '~/hooks/api/useDataSources';
import type { SystemPrompts } from '~/types/playground';

interface PlaygroundSidePanelProps {
  onAgentUpdate?: (agentId: string, version: string) => void;
  onConfigUpdate?: (prompts: SystemPrompts) => void;
}

export function PlaygroundSidePanel({ onAgentUpdate, onConfigUpdate }: PlaygroundSidePanelProps) {
  const { session, config, loading } = usePlayground();
  const { data: selectedAgent, isLoading: agentLoading } = useAgent(session?.selected_agent_id || '');
  const { data: dataSources } = useDataSources();
  
  // Model configuration state
  const [selectedProvider, setSelectedProvider] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  
  // Configuration state
  const [prompts, setPrompts] = useState<SystemPrompts>({
    base: config?.system_prompts?.base || '',
    context: config?.system_prompts?.context || '',
    guardrails: config?.system_prompts?.guardrails || '',
  });
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  
  // Tools and data sources state
  const [selectedTools, setSelectedTools] = useState<string[]>([]);
  const [selectedDataSources, setSelectedDataSources] = useState<string[]>([]);
  
  // Combobox states
  const [toolsOpen, setToolsOpen] = useState(false);
  const [dataSourcesOpen, setDataSourcesOpen] = useState(false);

  // Available providers and models
  const providers = [
    { value: 'openai', label: 'OpenAI' },
    { value: 'anthropic', label: 'Anthropic' },
    { value: 'google', label: 'Google' },
    { value: 'azure', label: 'Azure OpenAI' },
    { value: 'local', label: 'Local' },
  ];

  const modelsByProvider = {
    openai: [
      { value: 'gpt-4o', label: 'GPT-4o' },
      { value: 'gpt-4o-mini', label: 'GPT-4o Mini' },
      { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
      { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
    ],
    anthropic: [
      { value: 'claude-3-5-sonnet-20241022', label: 'Claude 3.5 Sonnet' },
      { value: 'claude-3-5-haiku-20241022', label: 'Claude 3.5 Haiku' },
      { value: 'claude-3-opus-20240229', label: 'Claude 3 Opus' },
    ],
    google: [
      { value: 'gemini-pro', label: 'Gemini Pro' },
      { value: 'gemini-pro-vision', label: 'Gemini Pro Vision' },
    ],
    azure: [
      { value: 'gpt-4o', label: 'GPT-4o (Azure)' },
      { value: 'gpt-4-turbo', label: 'GPT-4 Turbo (Azure)' },
      { value: 'gpt-35-turbo', label: 'GPT-3.5 Turbo (Azure)' },
    ],
    local: [
      { value: 'llama-3.1-8b', label: 'Llama 3.1 8B' },
      { value: 'llama-3.1-70b', label: 'Llama 3.1 70B' },
      { value: 'mistral-7b', label: 'Mistral 7B' },
    ],
  };

  // Load config when it changes
  useEffect(() => {
    if (config) {
      setPrompts({
        base: config.system_prompts?.base || '',
        context: config.system_prompts?.context || '',
        guardrails: config.system_prompts?.guardrails || '',
      });
      setSelectedTools(config.toolsets || []);
      setSelectedDataSources(config.data_sources || []);
    }
  }, [config]);

  // Load agent's actual configuration when agent is selected
  useEffect(() => {
    if (selectedAgent?.version) {
      const agentVersion = selectedAgent.version;
      
      // Load system prompts from agent
      if (agentVersion.system_prompts) {
        setPrompts({
          base: agentVersion.system_prompts.base || '',
          context: agentVersion.system_prompts.context || '',
          guardrails: agentVersion.system_prompts.guardrails || '',
        });
      }
      
      // Load tools from agent - use actual toolset data
      if (agentVersion.toolsets && agentVersion.toolsets.length > 0) {
        const toolIds = agentVersion.toolsets.map((toolset: any) => toolset.id);
        setSelectedTools(toolIds);
      } else {
        setSelectedTools([]);
      }
      
      // Load data sources from agent - use actual data source data
      if (agentVersion.data_sources && agentVersion.data_sources.length > 0) {
        const dataSourceIds = agentVersion.data_sources.map((ds: any) => ds.id);
        setSelectedDataSources(dataSourceIds);
      } else {
        setSelectedDataSources([]);
      }

      // Load model configuration from agent
      if (agentVersion.model_configuration) {
        setSelectedProvider(agentVersion.model_configuration.provider || '');
        setSelectedModel(agentVersion.model_configuration.model_id || '');
      }
    } else {
      // Clear data when no agent is selected
      setSelectedTools([]);
      setSelectedDataSources([]);
      setSelectedProvider('');
      setSelectedModel('');
    }
  }, [selectedAgent]);

  const handleSaveConfig = async () => {
    setIsSavingConfig(true);
    try {
      await onConfigUpdate?.(prompts);
      console.log('✅ Configuration saved successfully');
    } catch (error) {
      console.error('❌ Failed to save configuration:', error);
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleProviderChange = (providerValue: string) => {
    setSelectedProvider(providerValue);
    // Reset model when provider changes
    setSelectedModel('');
  };

  const handleModelChange = (modelValue: string) => {
    setSelectedModel(modelValue);
  };

  const hasConfigChanges = 
    prompts.base !== (config?.system_prompts?.base || '') ||
    prompts.context !== (config?.system_prompts?.context || '') ||
    prompts.guardrails !== (config?.system_prompts?.guardrails || '');

  // Available tools for combobox - use real agent toolsets
  const availableTools = selectedAgent?.version?.toolsets?.map((toolset: any) => ({
    value: toolset.id,
    label: toolset.name || toolset.id,
  })) || [];

  // Available data sources for combobox - use real data sources
  const availableDataSources = dataSources?.map((ds: any) => ({
    value: ds.id,
    label: ds.name,
  })) || [];

  const handleAddTool = (toolValue: string) => {
    if (!selectedTools.includes(toolValue)) {
      setSelectedTools(prev => [...prev, toolValue]);
    }
    setToolsOpen(false);
  };

  const handleAddDataSource = (dataSourceValue: string) => {
    if (!selectedDataSources.includes(dataSourceValue)) {
      setSelectedDataSources(prev => [...prev, dataSourceValue]);
    }
    setDataSourcesOpen(false);
  };

  const handleRemoveTool = (toolValue: string) => {
    setSelectedTools(prev => prev.filter(t => t !== toolValue));
  };

  const handleRemoveDataSource = (dataSourceValue: string) => {
    setSelectedDataSources(prev => prev.filter(ds => ds !== dataSourceValue));
  };

  const availableModels = modelsByProvider[selectedProvider as keyof typeof modelsByProvider] || [];

  return (
    <div className="h-full flex flex-col bg-muted/30">
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">

          {/* Model Section - Editable */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-medium text-sm">Model</h3>
            </div>
            
            <div className="space-y-3">
              {/* Provider and Model Selection - Horizontal */}
              <div className="grid grid-cols-2 gap-3">
                {/* Provider Selection */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-foreground">Provider</label>
                  <Combobox
                    options={providers}
                    value={selectedProvider}
                    onValueChange={handleProviderChange}
                    placeholder="Select provider..."
                    searchPlaceholder="Search providers..."
                    emptyText="No provider found."
                    triggerClassName="h-8 text-xs"
                    contentClassName="w-full"
                  />
                </div>

                {/* Model Selection */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-foreground">Model</label>
                  <Combobox
                    options={availableModels}
                    value={selectedModel}
                    onValueChange={handleModelChange}
                    placeholder="Select model..."
                    searchPlaceholder="Search models..."
                    emptyText="No model found."
                    disabled={!selectedProvider}
                    triggerClassName="h-8 text-xs"
                    contentClassName="w-full"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Tools Section - Horizontal */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-medium text-sm">Tools</h3>
              <Popover open={toolsOpen} onOpenChange={setToolsOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="h-6 text-xs ml-auto">
                    <Plus className="h-3 w-3 mr-1" />
                    Add
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Search tools..." className="h-9" />
                    <CommandList>
                      <CommandEmpty>No tools found.</CommandEmpty>
                      <CommandGroup>
                        {availableTools
                          .filter(tool => !selectedTools.includes(tool.value))
                          .map((tool) => (
                            <CommandItem
                              key={tool.value}
                              value={tool.value}
                              onSelect={() => handleAddTool(tool.value)}
                            >
                              {tool.label}
                            </CommandItem>
                          ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {selectedTools.length > 0 ? (
                selectedTools.map((toolValue) => {
                  const tool = availableTools.find(t => t.value === toolValue);
                  return (
                    <Badge 
                      key={toolValue} 
                      variant="secondary" 
                      className="text-xs px-2 py-1 flex items-center gap-1 hover:bg-secondary/80 transition-colors"
                    >
                      {tool?.label || toolValue}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-3 w-3 p-0 hover:bg-transparent ml-1"
                        onClick={() => handleRemoveTool(toolValue)}
                      >
                        <X className="h-2.5 w-2.5" />
                      </Button>
                    </Badge>
                  );
                })
              ) : (
                <div className="text-xs text-muted-foreground p-2 bg-muted/30 rounded-md w-full">
                  No tools selected
                </div>
              )}
            </div>
          </div>

          {/* Data Sources Section - Horizontal */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-medium text-sm">Data Sources</h3>
              <Popover open={dataSourcesOpen} onOpenChange={setDataSourcesOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="h-6 text-xs ml-auto">
                    <Plus className="h-3 w-3 mr-1" />
                    Add
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[200px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Search data sources..." className="h-9" />
                    <CommandList>
                      <CommandEmpty>No data sources found.</CommandEmpty>
                      <CommandGroup>
                        {availableDataSources
                          .filter(ds => !selectedDataSources.includes(ds.value))
                          .map((dataSource) => (
                            <CommandItem
                              key={dataSource.value}
                              value={dataSource.value}
                              onSelect={() => handleAddDataSource(dataSource.value)}
                            >
                              {dataSource.label}
                            </CommandItem>
                          ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {selectedDataSources.length > 0 ? (
                selectedDataSources.map((dataSourceValue) => {
                  const dataSource = availableDataSources.find(ds => ds.value === dataSourceValue);
                  return (
                    <Badge 
                      key={dataSourceValue} 
                      variant="secondary" 
                      className="text-xs px-2 py-1 flex items-center gap-1 hover:bg-secondary/80 transition-colors"
                    >
                      {dataSource?.label || dataSourceValue}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-3 w-3 p-0 hover:bg-transparent ml-1"
                        onClick={() => handleRemoveDataSource(dataSourceValue)}
                      >
                        <X className="h-2.5 w-2.5" />
                      </Button>
                    </Badge>
                  );
                })
              ) : (
                <div className="text-xs text-muted-foreground p-2 bg-muted/30 rounded-md w-full">
                  No data sources selected
                </div>
              )}
            </div>
          </div>

          {/* System Prompts */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
              <h3 className="font-medium text-sm">System Prompts</h3>
              {hasConfigChanges && (
                <Badge variant="outline" className="text-xs h-5 px-2 ml-auto">
                  Unsaved
                </Badge>
              )}
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-foreground">Base Prompt</label>
                <Textarea
                  value={prompts.base}
                  onChange={(e) => setPrompts(prev => ({ ...prev, base: e.target.value }))}
                  placeholder="Define the agent's core behavior and personality..."
                  className="min-h-[80px] text-xs resize-none"
                />
                <p className="text-xs text-muted-foreground">Primary instruction that defines how the agent should behave</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-medium text-foreground">Context Prompt</label>
                <Textarea
                  value={prompts.context}
                  onChange={(e) => setPrompts(prev => ({ ...prev, context: e.target.value }))}
                  placeholder="Add domain-specific context and instructions..."
                  className="min-h-[80px] text-xs resize-none"
                />
                <p className="text-xs text-muted-foreground">Additional context for specific use cases or domains</p>
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-medium text-foreground">Guardrails</label>
                <Textarea
                  value={prompts.guardrails}
                  onChange={(e) => setPrompts(prev => ({ ...prev, guardrails: e.target.value }))}
                  placeholder="Define safety constraints and response boundaries..."
                  className="min-h-[80px] text-xs resize-none"
                />
                <p className="text-xs text-muted-foreground">Safety constraints and boundaries for responses</p>
              </div>
              
              <Button 
                size="sm" 
                onClick={handleSaveConfig}
                disabled={!hasConfigChanges || isSavingConfig}
                className="h-8 text-xs w-full"
              >
                <Save className="h-3 w-3 mr-1" />
                {isSavingConfig ? 'Saving...' : 'Save Prompts'}
              </Button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-3">
            <h3 className="text-xs font-medium text-muted-foreground">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" size="sm" className="h-8 text-xs">
                Reset Config
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs">
                Export Config
              </Button>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}