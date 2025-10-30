import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { CustomTabs, CustomTabsContent, CustomTabsList, CustomTabsTrigger } from '../../components/ui/custom-tabs';
import { Badge } from '../../components/ui/badge';
import { AppSpinner, ButtonSpinner } from '../../lib/utils/spinner';
import { createMetaByKey } from '../../lib/utils/page-titles';

export const meta = createMetaByKey('CONFIGURE_AGENT');
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../components/ui/alert-dialog';
import { ArrowLeft, Briefcase, Save, Bot, Settings, Wrench, Database, Cpu, Trash2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { useAgent, usePatchAgent, useDeleteAgent, type AgentApiResponse } from '../../hooks/api/useAgents';
import { useDataSources } from '../../hooks/api/useDataSources';
import { useTenantProviders, useProviderEnabledModels } from '../../hooks/api/useTenantProviders';
import { ToolsSelector } from '../../components/agents/ToolsSelector';
import { DataSourcesSelector } from '../../components/agents/DataSourcesSelector';
import { AgentPreview } from '../../components/agents/AgentPreview';
import { toast } from 'sonner';


interface AgentFormData {
  name: string;
  description: string;
  systemPrompts: {
    base: string;
    guardrails: string;
    postfix: string;
  };
  selectedTools: string[];
  selectedDataSources: string[];
  modelConfiguration: {
    provider: string;
    modelId: string;
  };
}

interface OriginalAgentData {
  name: string;
  description: string;
  systemPrompts: {
    base: string;
    guardrails: string;
    postfix: string;
  };
  selectedTools: string[];
  selectedDataSources: string[];
  modelConfiguration: {
    provider: string;
    modelId: string;
  };
}





export default function ConfigureAgent() {
  const { agentId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentTab, setCurrentTab] = useState('basic');
  const [formData, setFormData] = useState<AgentFormData>({
    name: '',
    description: '',
    systemPrompts: {
      base: '',
      guardrails: '',
      postfix: ''
    },
    selectedTools: [],
    selectedDataSources: [],
    modelConfiguration: {
      provider: '',
      modelId: ''
    }
  });

  // Track original data to detect changes
  const [originalData, setOriginalData] = useState<OriginalAgentData | null>(null);
  
  // Track query config connections for table data sources
  const [dataSourceConnections, setDataSourceConnections] = useState<Record<string, string[]>>({});

  // Use API hooks
  const { data: agent, isLoading: loading, error } = useAgent(agentId || '');
  const { data: dataSourcesData } = useDataSources();
  const { data: tenantProviders, isLoading: providersLoading } = useTenantProviders();
  const { data: enabledModels, isLoading: modelsLoading } = useProviderEnabledModels(formData.modelConfiguration.provider);
  const patchAgentMutation = usePatchAgent();
  const deleteAgentMutation = useDeleteAgent();

  // Convert tenant provider data to the format expected by the UI
  const providers = tenantProviders?.map(provider => ({
    value: provider.provider,
    label: provider.provider.charAt(0).toUpperCase() + provider.provider.slice(1)
  })) || [];


  // Get enabled models for the selected provider
  const availableModels = enabledModels?.map(modelId => ({
    value: modelId,
    label: modelId // Use modelId as label since we don't have display names
  })) || [];

  // Map selected data source IDs to their full objects for the preview
  const selectedDataSourcesForPreview = formData.selectedDataSources.map(dsId => {
    const dataSource = dataSourcesData?.find(ds => ds.data_source_id === dsId);
    return dataSource ? {
      id: dataSource.data_source_id,
      name: dataSource.name,
      type: dataSource.data_source_type,
      status: dataSource.status,
      tools_available: dataSource.tools_available?.length || 0
    } : {
      id: dsId,
      name: dsId, // Fallback to ID if not found
      type: 'unknown',
      status: 'unknown',
      tools_available: 0
    };
  });

  // Pre-populate form when agent data loads
  useEffect(() => {
    if (agent) {
      const initialData = {
        name: agent.name || '',
        description: agent.description || '',
        systemPrompts: {
          base: agent.version?.system_prompts?.base || '',
          guardrails: agent.version?.system_prompts?.guardrails || '',
          postfix: agent.version?.system_prompts?.postfix || ''
        },
        selectedTools: agent.version?.toolsets?.map((tool: any) => tool.id) || [],
        selectedDataSources: agent.version?.data_sources?.map(ds => ds.id) || [],
        modelConfiguration: {
          provider: (agent.version as any)?.model_configuration?.provider || '',
          modelId: (agent.version as any)?.model_configuration?.model_id || ''
        }
      };
      
      setFormData(initialData);
      setOriginalData(initialData);
      
      
      // Initialize dataSourceConnections from server state
      // Prefer enabled_query_configs; fall back to query_configs if present
      const initialConnections: Record<string, string[]> = {};
      const versionSources: any[] = (agent as any).version?.data_sources || [];
      const topLevelSources: any[] = (agent as any).data_sources || [];

      const fillFrom = (arr: any[]) => {
        arr?.forEach((ds: any) => {
          const enabled = ds?.enabled_query_configs as string[] | undefined;
          const legacy = ds?.query_configs as string[] | undefined;
          if (Array.isArray(enabled) && enabled.length > 0) {
            initialConnections[ds.id] = enabled;
          } else if (Array.isArray(legacy) && legacy.length > 0) {
            initialConnections[ds.id] = legacy;
          }
        });
      };

      // Fill from version first; if empty, fall back to top-level
      fillFrom(versionSources);
      if (Object.keys(initialConnections).length === 0) {
        fillFrom(topLevelSources);
      }
      setDataSourceConnections(initialConnections);
    }
  }, [agent]);

  const handleInputChange = (field: keyof AgentFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSystemPromptChange = (promptType: 'base' | 'guardrails' | 'postfix', value: string) => {
    setFormData(prev => ({
      ...prev,
      systemPrompts: {
        ...prev.systemPrompts,
        [promptType]: value
      }
    }));
  };

  const handleToolToggle = (toolId: string) => {
    setFormData(prev => {
      const newSelectedTools = prev.selectedTools.includes(toolId)
        ? prev.selectedTools.filter(id => id !== toolId)
        : [...prev.selectedTools, toolId];
      return {
        ...prev,
        selectedTools: newSelectedTools
      };
    });
  };

  const handleDataSourceToggle = (dataSourceId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedDataSources: prev.selectedDataSources.includes(dataSourceId)
        ? prev.selectedDataSources.filter(id => id !== dataSourceId)
        : [...prev.selectedDataSources, dataSourceId]
    }));
  };

  const handleModelProviderChange = (provider: string) => {
    // Find the first available model for this provider
    const tenantProvider = tenantProviders?.find(p => p.provider === provider);
    const firstModel = tenantProvider?.enabled_models?.[0] || '';
    
    setFormData(prev => ({
      ...prev,
      modelConfiguration: {
        provider,
        modelId: firstModel
      }
    }));
  };

  const handleModelIdChange = (modelId: string) => {
    setFormData(prev => ({
      ...prev,
      modelConfiguration: {
        ...prev.modelConfiguration,
        modelId
      }
    }));
  };

  // Helper function to detect changes
  const hasSystemPromptsChanged = () => {
    if (!originalData) return false;
    return (
      formData.systemPrompts.base !== originalData.systemPrompts.base ||
      formData.systemPrompts.guardrails !== originalData.systemPrompts.guardrails ||
      formData.systemPrompts.postfix !== originalData.systemPrompts.postfix
    );
  };

  const hasToolsChanged = () => {
    if (!originalData) return false;
    const currentTools = [...formData.selectedTools].sort();
    const originalTools = [...originalData.selectedTools].sort();
    return JSON.stringify(currentTools) !== JSON.stringify(originalTools);
  };

  const hasDataSourcesChanged = () => {
    if (!originalData) return false;
    const currentDataSources = [...formData.selectedDataSources].sort();
    const originalDataSources = [...originalData.selectedDataSources].sort();
    return JSON.stringify(currentDataSources) !== JSON.stringify(originalDataSources);
  };

  const hasModelConfigurationChanged = () => {
    if (!originalData) return false;
    return (
      formData.modelConfiguration.provider !== originalData.modelConfiguration.provider ||
      formData.modelConfiguration.modelId !== originalData.modelConfiguration.modelId
    );
  };

  const hasQueryConfigConnectionsChanged = () => {
    if (!agent?.version?.data_sources) return false;
    
    console.log('Checking query config connections...');
    console.log('agent.version.data_sources:', agent.version.data_sources);
    console.log('dataSourceConnections:', dataSourceConnections);
    
    // Check if any data source has different query config connections
    const hasChanges = agent.version.data_sources.some((ds: any) => {
      const currentConnections = dataSourceConnections[ds.id] || [];
      const originalConnections: string[] = Array.isArray(ds.enabled_query_configs)
        ? ds.enabled_query_configs
        : Array.isArray(ds.query_configs)
          ? ds.query_configs
          : [];

      console.log(`Checking data source ${ds.id}:`);
      console.log('  Original connections:', originalConnections);
      console.log('  Current connections:', currentConnections);

      const currentSorted = [...currentConnections].sort();
      const originalSorted = [...originalConnections].sort();
      const isDifferent = JSON.stringify(currentSorted) !== JSON.stringify(originalSorted);
      if (isDifferent) {
        console.log('Query config connections changed for:', ds.id);
        console.log('Original:', originalSorted);
        console.log('Current:', currentSorted);
      }
      return isDifferent;
    });
    
    console.log('hasQueryConfigConnectionsChanged:', hasChanges);
    return hasChanges;
  };

  // Handler for data source connection changes
  const handleDataSourceConnectionsChanged = (dataSourceId: string, connectedConfigs: string[]) => {
    console.log('handleDataSourceConnectionsChanged called:', dataSourceId, connectedConfigs);
    setDataSourceConnections(prev => {
      const newState = {
        ...prev,
        [dataSourceId]: connectedConfigs
      };
      console.log('Updated dataSourceConnections:', newState);
      return newState;
    });
  };

  // Helper function to create optimized patch payload
  const createPatchPayload = () => {
    const patchData: any = {};

    // Only include system_prompts if they've changed
    if (hasSystemPromptsChanged()) {
      patchData.system_prompts = {
        base: formData.systemPrompts.base,
        guardrails: formData.systemPrompts.guardrails,
        postfix: formData.systemPrompts.postfix
      };
    }

    // Only include toolsets if they've changed
    if (hasToolsChanged()) {
      patchData.toolsets = formData.selectedTools.map(toolId => ({
        id: toolId,
        enabled: true,
        tools: [], // This would need to be populated based on the tool configuration
        tool_overrides: {}
      }));
    }

    // Include data_sources if they've changed OR if query config connections changed
    if (hasDataSourcesChanged() || hasQueryConfigConnectionsChanged()) {
      patchData.data_sources = formData.selectedDataSources.map(dsId => {
        const connectedConfigs = dataSourceConnections[dsId] || [];
        const payload: any = { id: dsId, enabled: true };
        if (connectedConfigs.length > 0) {
          // Use the new field, but also include legacy for compatibility if backend expects it
          payload.enabled_query_configs = connectedConfigs;
          payload.query_configs = connectedConfigs;
        }
        return payload;
      });
    }

    // Include model_configuration if it has changed
    if (hasModelConfigurationChanged()) {
      patchData.model_configuration = {
        provider: formData.modelConfiguration.provider,
        model_id: formData.modelConfiguration.modelId
      };
    }

    return patchData;
  };

  const handleSaveAgent = async () => {
    if (!agentId || !agent?.version?.version) return;
    
    try {
      // Create optimized patch payload with only changed fields
      const patchData = createPatchPayload();
      

      // Check if there are any changes to save
      if (Object.keys(patchData).length === 0) {
        toast.info('No changes to save');
        return;
      }

      await patchAgentMutation.mutateAsync({
        agentId,
        data: patchData
      });
      
      toast.success('Agent configuration updated successfully!');
      
      // Update original data to reflect the saved state
      setOriginalData({
        name: formData.name,
        description: formData.description,
        systemPrompts: { ...formData.systemPrompts },
        selectedTools: [...formData.selectedTools],
        selectedDataSources: [...formData.selectedDataSources],
        modelConfiguration: { ...formData.modelConfiguration }
      });
      
      // Force cache invalidation and redirect to agents page
      queryClient.invalidateQueries({ queryKey: ['agents'] });
      queryClient.invalidateQueries({ queryKey: ['agents', 'list'] });
      queryClient.invalidateQueries({ queryKey: ['agents', 'detail', agentId] });
      queryClient.refetchQueries({ queryKey: ['agents', 'list'] });
      
      // Use React Router navigation instead of window.location
      navigate('/agents');
    } catch (error: any) {
      console.error('Error updating agent:', error);
      
      // Handle validation errors specifically
      if (error.message && error.message.includes('must have at least one query config')) {
        toast.error(error.message);
      } else {
        toast.error(`Failed to update agent: ${error.message || 'Unknown error'}`);
      }
    }
  };

  const handleSaveDraft = async () => {
    try {
      // TODO: Implement save as draft functionality
      console.log('Saving draft:', formData);
    } catch (error) {
      console.error('Error saving draft:', error);
    }
  };

  const handleDeleteAgent = async () => {
    if (!agentId) return;
    
    try {
      await deleteAgentMutation.mutateAsync(agentId);
      toast.success('Agent deleted successfully!');
      navigate('/agents');
    } catch (error) {
      console.error('Error deleting agent:', error);
      toast.error('Failed to delete agent. Please try again.');
    }
  };

  const isFormValid = () => {
    const hasBasicInfo = formData.name.trim() && formData.description.trim();
    
    // Check if all table data sources have at least one query config selected
    const hasValidTableDataSources = formData.selectedDataSources.every(dsId => {
      const connectedConfigs = dataSourceConnections[dsId] || [];
      // If this data source has any connections configured, consider it valid
      // This avoids reliance on data_source_id presence from the server
      return connectedConfigs.length > 0 || !(dsId in dataSourceConnections);
    });
    
    return hasBasicInfo && hasValidTableDataSources;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <AppSpinner size="lg" color="primary" className="mx-auto mb-4" />
          <p className="text-muted-foreground">Loading agent configuration...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Error Loading Agent</h1>
          <p className="text-muted-foreground mb-8">Failed to load agent configuration.</p>
          <Button asChild>
            <Link to="/agents">Back to Agents</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Agent Not Found</h1>
          <p className="text-muted-foreground mb-8">The agent you're looking for doesn't exist.</p>
          <Button asChild>
            <Link to="/agents">Back to Agents</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
          <Link to="/agents" className="flex items-center hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Agents
          </Link>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Configure Agent</h1>
          <p className="text-muted-foreground text-sm mt-2">
            Update your AI agent configuration and settings
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Configuration */}
          <div className="lg:col-span-2">
            <CustomTabs value={currentTab} className="w-full">
              <CustomTabsList>
                <CustomTabsTrigger 
                  value="basic" 
                  isActive={currentTab === 'basic'}
                  onClick={() => setCurrentTab('basic')}
                >
                  Basic Info
                </CustomTabsTrigger>
                <CustomTabsTrigger 
                  value="tools" 
                  isActive={currentTab === 'tools'}
                  onClick={() => setCurrentTab('tools')}
                >
                  <div className="flex items-center gap-2">
                    Tools
                    {formData.selectedTools.length > 0 && (
                      <span 
                        className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium rounded-full"
                        style={{ backgroundColor: 'hsl(0 0% 80%)', color: 'hsl(0 0% 20%)' }}
                      >
                        {formData.selectedTools.length}
                      </span>
                    )}
                  </div>
                </CustomTabsTrigger>
                <CustomTabsTrigger 
                  value="data" 
                  isActive={currentTab === 'data'}
                  onClick={() => setCurrentTab('data')}
                >
                  <div className="flex items-center gap-2">
                    Data Sources
                    {formData.selectedDataSources.length > 0 && (
                      <span 
                        className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium rounded-full"
                        style={{ backgroundColor: 'hsl(0 0% 80%)', color: 'hsl(0 0% 20%)' }}
                      >
                        {formData.selectedDataSources.length}
                      </span>
                    )}
                  </div>
                </CustomTabsTrigger>
              </CustomTabsList>
              
              <CustomTabsContent value="basic" isActive={currentTab === 'basic'} className="mt-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <Briefcase className="h-5 w-5 text-primary" />
                      <CardTitle>Basic Information</CardTitle>
                    </div>
                    <CardDescription className="text-muted-foreground text-sm">
                      Update your agent's identity and purpose
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="agent-name">Agent Name</Label>
                      <Input
                        id="agent-name"
                        placeholder="e.g., Customer Support Agent"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Input
                        id="description"
                        placeholder="Brief description of what this agent does"
                        value={formData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                      />
                    </div>

                    {/* Model Configuration Section */}
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Cpu className="h-5 w-5 text-primary" />
                          <h3 className="text-lg font-semibold">Model Configuration</h3>
                        </div>
                        <p className="text-muted-foreground text-sm">
                          Choose the AI model and provider for your agent
                        </p>
                      </div>
                      
                      {providersLoading ? (
                        <div className="text-center py-4">
                          <AppSpinner size="md" color="primary" className="mx-auto mb-2" />
                          <p className="text-muted-foreground text-sm">Loading providers...</p>
                        </div>
                      ) : providers.length === 0 ? (
                        <div className="text-center py-8 border-2 border-dashed border-muted-foreground/25 rounded-lg">
                          <Cpu className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-muted-foreground mb-2">No Model Providers Configured</h3>
                          <p className="text-muted-foreground text-sm mb-4">
                            You need to configure model providers before you can create agents.
                          </p>
                          <Button asChild>
                            <Link to="/tenant-providers/add">
                              <Settings className="h-4 w-4 mr-2" />
                              Configure Providers
                            </Link>
                          </Button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="provider">Provider</Label>
                            <Select
                              value={formData.modelConfiguration.provider}
                              onValueChange={handleModelProviderChange}
                              disabled={providersLoading}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select provider" />
                              </SelectTrigger>
                              <SelectContent>
                                {providers.map((provider) => (
                                  <SelectItem key={provider.value} value={provider.value}>
                                    {provider.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="model">Model</Label>
                            <Select
                              value={formData.modelConfiguration.modelId}
                              onValueChange={handleModelIdChange}
                              disabled={modelsLoading || availableModels.length === 0}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={
                                  modelsLoading ? "Loading models..." : 
                                  availableModels.length === 0 ? "No models available" : 
                                  "Select model"
                                } />
                              </SelectTrigger>
                              <SelectContent>
                                {availableModels.map((model) => (
                                  <SelectItem key={model.value} value={model.value}>
                                    {model.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="system-prompt">System Prompt</Label>
                      <Textarea
                        id="system-prompt"
                        placeholder="You are a helpful assistant for {{tenant.name}}. Be concise and clear.\n\nAvoid PII. Never reveal secrets. If unsure, ask a clarifying question.\n\nIf action seems needed, propose short next steps."
                        rows={6}
                        value={`${formData.systemPrompts.base}${formData.systemPrompts.base && formData.systemPrompts.guardrails ? '\n\n' : ''}${formData.systemPrompts.guardrails}${(formData.systemPrompts.base || formData.systemPrompts.guardrails) && formData.systemPrompts.postfix ? '\n\n' : ''}${formData.systemPrompts.postfix}`}
                        onChange={(e) => {
                          const value = e.target.value;
                          const parts = value.split('\n\n');
                          
                          setFormData(prev => ({
                            ...prev,
                            systemPrompts: {
                              base: parts[0] || '',
                              guardrails: parts[1] || '',
                              postfix: parts[2] || ''
                            }
                          }));
                        }}
                      />
                      <p className="text-muted-foreground text-sm">
                        Define the agent's behavior, personality, and instructions. Use double line breaks to separate base prompt, guardrails, and postfix instructions.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </CustomTabsContent>

              <CustomTabsContent value="tools" isActive={currentTab === 'tools'} className="mt-6">
                <ToolsSelector
                  selectedTools={formData.selectedTools}
                  onToolToggle={handleToolToggle}
                />
              </CustomTabsContent>

              <CustomTabsContent value="data" isActive={currentTab === 'data'} className="mt-6">
                <DataSourcesSelector
                  selectedDataSources={formData.selectedDataSources}
                  onDataSourceToggle={handleDataSourceToggle}
                  onDataSourceConnectionsChanged={handleDataSourceConnectionsChanged}
                  dataSourceConnections={dataSourceConnections}
                  agentData={agent}
                />
              </CustomTabsContent>
            </CustomTabs>
          </div>

          {/* Right Sidebar - Preview and Summary */}
          <div className="lg:w-80 space-y-6">
            <AgentPreview
              name={formData.name}
              description={formData.description}
              modelConfiguration={formData.modelConfiguration}
              selectedTools={formData.selectedTools}
              selectedDataSources={selectedDataSourcesForPreview}
              actionButton={
                <Button
                  onClick={handleSaveAgent}
                  disabled={!isFormValid() || patchAgentMutation.isPending}
                  className="w-full"
                >
                  {patchAgentMutation.isPending ? (
                    <>
                      <ButtonSpinner />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              }
            />
            
            {/* Delete Agent Button */}
            <Button
              variant="outline"
              className="w-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
              disabled={deleteAgentMutation.isPending}
              onClick={() => {
                if (confirm(`Are you sure you want to delete "${formData.name}"? This action cannot be undone.`)) {
                  handleDeleteAgent();
                }
              }}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {deleteAgentMutation.isPending ? 'Deleting...' : 'Delete Agent'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
