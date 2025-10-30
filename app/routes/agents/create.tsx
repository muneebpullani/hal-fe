import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { CustomTabs, CustomTabsContent, CustomTabsList, CustomTabsTrigger } from '../../components/ui/custom-tabs';
import { ArrowLeft, Briefcase, Save, Cpu, ArrowRight, ArrowLeft as ArrowLeftIcon } from 'lucide-react';
import { AppSpinner, ButtonSpinner } from '../../lib/utils/spinner';
import { createMetaByKey } from '../../lib/utils/page-titles';

export const meta = createMetaByKey('CREATE_AGENT');
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select';
import { ToolsSelector } from '../../components/agents/ToolsSelector';
import { DataSourcesSelector } from '../../components/agents/DataSourcesSelector';
import { AgentPreview } from '../../components/agents/AgentPreview';
import { useDataSources } from '../../hooks/api/useDataSources';
import { useCreateAgent, type CreateAgentRequest } from '../../hooks/api/useAgents';
import { useTenantProviders, useProviderEnabledModels } from '../../hooks/api/useTenantProviders';
import { toast } from 'sonner';

interface AgentFormData {
  name: string;
  description: string;
  systemPrompt: string;
  selectedTools: string[];
  selectedDataSources: string[];
  modelConfiguration: {
    provider: string;
    modelId: string;
  };
}



export default function CreateAgent() {
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState('basic');
  const [dataSourceConnections, setDataSourceConnections] = useState<Record<string, any[]>>({});
  const [formData, setFormData] = useState<AgentFormData>({
    name: '',
    description: '',
    systemPrompt: '',
    selectedTools: [],
    selectedDataSources: [],
    modelConfiguration: {
      provider: '',
      modelId: ''
    }
  });

  const { data: dataSourcesData } = useDataSources();
  const createAgentMutation = useCreateAgent();
  const { data: tenantProviders, isLoading: providersLoading } = useTenantProviders();
  const { data: enabledModels, isLoading: modelsLoading } = useProviderEnabledModels(formData.modelConfiguration.provider);

  // Convert tenant provider data to the format expected by the UI
  const providers = tenantProviders?.map(provider => ({
    value: provider.provider,
    label: provider.provider.charAt(0).toUpperCase() + provider.provider.slice(1)
  })) || [];

  // Get enabled models for the selected provider
  // Note: enabledModels is an array of model IDs (strings), not model objects
  const availableModels = enabledModels?.map(modelId => ({
    value: modelId,
    label: modelId // Use modelId as both value and label for now
  })) || [];

  // Set initial provider and model when tenant providers are loaded
  useEffect(() => {
    if (tenantProviders && tenantProviders.length > 0 && !formData.modelConfiguration.provider) {
      const firstProvider = tenantProviders[0];
      const firstModel = firstProvider.enabled_models?.[0] || '';
      
      setFormData(prev => ({
        ...prev,
        modelConfiguration: {
          provider: firstProvider.provider,
          modelId: firstModel
        }
      }));
    }
  }, [tenantProviders, formData.modelConfiguration.provider]);

  const handleInputChange = (field: keyof AgentFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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

  const handleDataSourceConnectionsChanged = (dataSourceId: string, connections: any[]) => {
    setDataSourceConnections(prev => ({
      ...prev,
      [dataSourceId]: connections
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

  const handleCreateAgent = async () => {
    try {
      // Validate that we have a model configuration
      if (!formData.modelConfiguration.provider || !formData.modelConfiguration.modelId) {
        toast.error('Please select a provider and model before creating the agent.');
        return;
      }

      // Transform form data to match CreateAgentRequest interface
      const createAgentData: CreateAgentRequest = {
        name: formData.name,
        description: formData.description,
        engine: 'local', // Default to local engine
        labels: [], // Empty labels for now
        model_configuration: {
          provider: formData.modelConfiguration.provider,
          model_id: formData.modelConfiguration.modelId
        },
        system_prompts: formData.systemPrompt ? {
          base: formData.systemPrompt
        } : undefined,
        tools: formData.selectedTools.map(toolId => ({
          id: toolId,
          mode: 'enabled' // Default mode
        })),
        // Note: data_sources are typically handled separately via agent configuration
        // They're not part of the initial agent creation request
      };

      console.log('Creating agent with data:', createAgentData);
      
      const result = await createAgentMutation.mutateAsync(createAgentData);
      
      toast.success('Agent created successfully!');
      console.log('Agent created:', result);
      
      // Navigate to the agents list page
      navigate('/agents');
    } catch (error) {
      console.error('Error creating agent:', error);
      toast.error('Failed to create agent. Please try again.');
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
    return formData.name.trim() && 
           formData.description.trim() && 
           formData.modelConfiguration.provider && 
           formData.modelConfiguration.modelId;
  };

  // Tab navigation functions
  const handleNext = () => {
    const tabs = ['basic', 'tools', 'data'];
    const currentIndex = tabs.indexOf(currentTab);
    if (currentIndex < tabs.length - 1) {
      setCurrentTab(tabs[currentIndex + 1]);
    } else if (currentIndex === tabs.length - 1) {
      // If we're on the last tab, create the agent
      handleCreateAgent();
    }
  };

  const handlePrevious = () => {
    const tabs = ['basic', 'tools', 'data'];
    const currentIndex = tabs.indexOf(currentTab);
    if (currentIndex > 0) {
      setCurrentTab(tabs[currentIndex - 1]);
    }
  };

  const canProceedFromBasic = () => {
    return formData.name.trim() && 
           formData.description.trim() && 
           formData.modelConfiguration.provider && 
           formData.modelConfiguration.modelId;
  };

  const getBasicValidationMessage = () => {
    if (!formData.name.trim()) return 'Agent name is required';
    if (!formData.description.trim()) return 'Description is required';
    if (!formData.modelConfiguration.provider) return 'Please select a provider';
    if (!formData.modelConfiguration.modelId) return 'Please select a model';
    return '';
  };

  const canProceedFromTools = () => {
    return true; // Tools are optional
  };

  const canProceedFromData = () => {
    return true; // Data sources are optional
  };

  const getNextButtonText = () => {
    switch (currentTab) {
      case 'basic': return 'Next: Configure Tools';
      case 'tools': return 'Next: Add Data Sources';
      case 'data': return 'Create Agent';
      default: return 'Next';
    }
  };

  const getPreviousButtonText = () => {
    switch (currentTab) {
      case 'tools': return 'Back: Basic Info';
      case 'data': return 'Back: Tools';
      default: return 'Back';
    }
  };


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
          <h1 className="text-3xl font-bold tracking-tight">Create New Agent</h1>
          <p className="text-muted-foreground text-sm mt-2">
            Configure your AI agent with tools and data sources
          </p>
          
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Configuration */}
          <div className="lg:col-span-2">
            <CustomTabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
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
                <div className="space-y-6">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="space-y-6">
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
                            placeholder="Define the agent's behavior, personality, and instructions..."
                            rows={4}
                            value={formData.systemPrompt}
                            onChange={(e) => handleInputChange('systemPrompt', e.target.value)}
                          />
                          <p className="text-muted-foreground text-sm">
                            Define the agent's behavior, personality, and instructions. Use double line breaks to separate base prompt, guardrails, and postfix instructions.
                          </p>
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

                        {/* Validation Message */}
                        {!canProceedFromBasic() && (
                          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-muted-foreground text-sm">
                              {getBasicValidationMessage()}
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Next Button */}
                  <div className="pt-1">
                    <Button
                      onClick={handleNext}
                      disabled={!canProceedFromBasic()}
                      className="w-full flex items-center justify-center"
                    >
                      {getNextButtonText()}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </CustomTabsContent>

              <CustomTabsContent value="tools" isActive={currentTab === 'tools'} className="mt-6">
                <div className="space-y-6">
                  <ToolsSelector
                    selectedTools={formData.selectedTools}
                    onToolToggle={handleToolToggle}
                  />
                  
                  {/* Navigation Buttons */}
                  <div className="pt-1 flex space-x-3">
                    <Button
                      variant="outline"
                      onClick={handlePrevious}
                      className="flex-1 flex items-center justify-center"
                    >
                      <ArrowLeftIcon className="h-4 w-4 mr-2" />
                      {getPreviousButtonText()}
                    </Button>
                    
                    <Button
                      onClick={handleNext}
                      disabled={!canProceedFromTools()}
                      className="flex-1 flex items-center justify-center"
                    >
                      {getNextButtonText()}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </CustomTabsContent>

              <CustomTabsContent value="data" isActive={currentTab === 'data'} className="mt-6">
                <div className="space-y-6">
                  <DataSourcesSelector
                    selectedDataSources={formData.selectedDataSources}
                    onDataSourceToggle={handleDataSourceToggle}
                    onDataSourceConnectionsChanged={handleDataSourceConnectionsChanged}
                    dataSourceConnections={dataSourceConnections}
                  />
                  
                  {/* Navigation Buttons */}
                  <div className="pt-1 flex space-x-3">
                    <Button
                      variant="outline"
                      onClick={handlePrevious}
                      className="flex-1 flex items-center justify-center"
                    >
                      <ArrowLeftIcon className="h-4 w-4 mr-2" />
                      {getPreviousButtonText()}
                    </Button>
                    
                    <Button
                      onClick={handleCreateAgent}
                      disabled={!isFormValid() || createAgentMutation.isPending}
                      className="flex-1 flex items-center justify-center"
                    >
                      {createAgentMutation.isPending ? (
                        <>
                          <ButtonSpinner />
                          Creating...
                        </>
                      ) : (
                        <>
                          Create Agent
                          <ArrowRight className="h-4 w-4 ml-2" />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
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
              selectedDataSources={[]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
