import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { ArrowLeft, Briefcase, Save, Bot } from 'lucide-react';
import { useAgent, usePatchAgentVersion, type AgentApiResponse } from '../../hooks/api/useAgents';
import { useDataSources } from '../../hooks/api/useDataSources';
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
}





export default function ConfigureAgent() {
  const { agentId } = useParams();
  const [formData, setFormData] = useState<AgentFormData>({
    name: '',
    description: '',
    systemPrompts: {
      base: '',
      guardrails: '',
      postfix: ''
    },
    selectedTools: [],
    selectedDataSources: []
  });

  // Track original data to detect changes
  const [originalData, setOriginalData] = useState<OriginalAgentData | null>(null);
  
  // Track query config connections for table data sources
  const [dataSourceConnections, setDataSourceConnections] = useState<Record<string, string[]>>({});

  // Use API hooks
  const { data: agent, isLoading: loading, error } = useAgent(agentId || '');
  const { data: dataSourcesData } = useDataSources();
  const patchAgentVersionMutation = usePatchAgentVersion();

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
        selectedTools: agent.version?.toolsets?.map(tool => tool.id) || [],
        selectedDataSources: agent.version?.data_sources?.map(ds => ds.id) || []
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
    setFormData(prev => ({
      ...prev,
      selectedTools: prev.selectedTools.includes(toolId)
        ? prev.selectedTools.filter(id => id !== toolId)
        : [...prev.selectedTools, toolId]
    }));
  };

  const handleDataSourceToggle = (dataSourceId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedDataSources: prev.selectedDataSources.includes(dataSourceId)
        ? prev.selectedDataSources.filter(id => id !== dataSourceId)
        : [...prev.selectedDataSources, dataSourceId]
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
        prefix: formData.systemPrompts.guardrails ? 
          `${formData.systemPrompts.base}\n\n${formData.systemPrompts.guardrails}` : 
          formData.systemPrompts.base,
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

      await patchAgentVersionMutation.mutateAsync({
        agentId,
        version: agent.version.version,
        data: patchData
      });
      
      toast.success('Agent configuration updated successfully!');
      
      // Update original data to reflect the saved state
      setOriginalData({
        name: formData.name,
        description: formData.description,
        systemPrompts: { ...formData.systemPrompts },
        selectedTools: [...formData.selectedTools],
        selectedDataSources: [...formData.selectedDataSources]
      });
      
      // Redirect to agents page after saving
      window.location.href = '/agents';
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
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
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
          <p className="text-muted-foreground mt-2">
            Update your AI agent configuration and settings
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Configuration */}
          <div className="lg:col-span-2 space-y-8">
            {/* Basic Information Section */}
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Briefcase className="h-5 w-5 text-primary" />
                  <CardTitle>Basic Information</CardTitle>
                </div>
                <CardDescription>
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
                  <p className="text-sm text-muted-foreground">
                    Define the agent's behavior, personality, and instructions. Use double line breaks to separate base prompt, guardrails, and postfix instructions.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Tools & Capabilities Section */}
            <ToolsSelector
              selectedTools={formData.selectedTools}
              onToolToggle={handleToolToggle}
            />

            {/* Data Sources Section */}
            <DataSourcesSelector
              selectedDataSources={formData.selectedDataSources}
              onDataSourceToggle={handleDataSourceToggle}
              onDataSourceConnectionsChanged={handleDataSourceConnectionsChanged}
              dataSourceConnections={dataSourceConnections}
              agentData={agent}
            />
          </div>

          {/* Right Column - Preview */}
          <div className="space-y-6">
            {/* Preview Card */}
            <AgentPreview
              name={formData.name}
              description={formData.description}
              selectedTools={formData.selectedTools}
              selectedDataSources={
                dataSourcesData?.filter(ds => 
                  formData.selectedDataSources.includes(ds.data_source_id)
                ).map(ds => ({
                  id: ds.data_source_id,
                  name: ds.name,
                  type: ds.data_source_type,
                  status: ds.status,
                  tools_available: ds.tools_available?.length || 0
                })) || []
              }
            />

            {/* Action Buttons */}
            <div className="space-y-3">
              {/* Warning for table data sources without query configs */}
              {formData.selectedDataSources.some(dsId => {
                const connectedConfigs = dataSourceConnections[dsId] || [];
                return connectedConfigs.length === 0 && dsId in dataSourceConnections;
              }) && (
                <div className="p-2 bg-amber-50 border border-amber-200 rounded-md">
                  <div className="flex items-center space-x-2">
                    <div className="text-amber-600 text-sm">⚠️</div>
                    <p className="text-xs text-amber-700">
                      Some table data sources need query tools configured
                    </p>
                  </div>
                </div>
              )}
              
              <Button
                onClick={handleSaveAgent}
                disabled={!isFormValid() || patchAgentVersionMutation.isPending}
                className="w-full"
              >
                {patchAgentVersionMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                variant="outline"
                onClick={handleSaveDraft}
                className="w-full"
              >
                <Save className="h-4 w-4 mr-2" />
                Save as Draft
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ErrorBoundary() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Bot className="w-8 h-8 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Error Loading Agent Configuration
        </h1>
        <p className="text-gray-600 mb-8">
          We encountered an error while loading the agent configuration page. Please try again.
        </p>
        <Button asChild>
          <Link to="/agents">Back to Agents</Link>
        </Button>
      </div>
    </div>
  );
}
