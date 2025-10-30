/**
 * Add Tenant Provider Page
 * 
 * Form for adding new tenant model provider configurations:
 * - Provider selection
 * - API key configuration
 * - Endpoint URL configuration
 * - Model selection
 * - Default provider settings
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Badge } from '~/components/ui/badge';
import { Separator } from '~/components/ui/separator';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from '~/components/ui/field';
import { 
  ArrowLeft, 
  Server, 
  Key, 
  Cpu, 
  TestTube, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { ModelMultiSelect } from '~/components/ui/multi-select-combobox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import { useModelProviders, useAvailableModels, useCreateTenantProvider, useTestProviderApiKey } from '~/hooks/api/useTenantProviders';
import { toast } from 'sonner';
import type { CreateTenantProviderRequest } from '~/types/tenant-providers';

export default function AddTenantProviderPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<CreateTenantProviderRequest>({
    provider: 'openai',
    api_key: '',
    enabled_models: [],
    default_model: '',
    additional_config: {}
  });
  
  const [showApiKey, setShowApiKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  
  // Check if all required fields are filled and API key is verified
  const isFormValid = formData.provider && 
                     formData.api_key.trim() && 
                     testResult?.success && 
                     formData.enabled_models.length > 0 && 
                     formData.default_model;

  // Check if a provider is selected
  const isProviderSelected = !!formData.provider;

  const { 
    data: availableProviders, 
    isLoading: providersLoading 
  } = useModelProviders();

  const { 
    data: availableModels, 
    isLoading: modelsLoading 
  } = useAvailableModels(formData.provider);

  const createProviderMutation = useCreateTenantProvider();
  const testProviderMutation = useTestProviderApiKey();

  const handleInputChange = (field: keyof CreateTenantProviderRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear test result when form changes
    if (testResult) {
      setTestResult(null);
    }
  };

  const handleProviderChange = (provider: string) => {
    setFormData(prev => ({
      ...prev,
      provider: provider as any,
      enabled_models: [],
      default_model: ''
    }));
    setTestResult(null);
  };

  const handleModelToggle = (modelId: string) => {
    setFormData(prev => ({
      ...prev,
      enabled_models: prev.enabled_models.includes(modelId)
        ? prev.enabled_models.filter(id => id !== modelId)
        : [...prev.enabled_models, modelId]
    }));
  };

  const handleDefaultModelChange = (modelId: string) => {
    setFormData(prev => ({
      ...prev,
      default_model: modelId,
      // Ensure the default model is also enabled
      enabled_models: prev.enabled_models.includes(modelId) 
        ? prev.enabled_models 
        : [...prev.enabled_models, modelId]
    }));
  };

  const getDefaultEndpoint = (provider: string): string => {
    const endpoints: Record<string, string> = {
      'openai': 'https://api.openai.com/v1',
      'anthropic': 'https://api.anthropic.com',
      'azure_openai': 'https://your-resource.openai.azure.com/',
      'google': 'https://generativelanguage.googleapis.com/v1beta',
      'groq': 'https://api.groq.com/openai/v1',
      'ollama': 'http://localhost:11434'
    };
    return endpoints[provider] || '';
  };

  const handleTestConnection = async () => {
    if (!formData.api_key.trim()) {
      toast.error('Please enter an API key to test');
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const result = await testProviderMutation.mutateAsync({
        provider: formData.provider,
        testRequest: {
          api_key: formData.api_key,
          endpoint_url: formData.endpoint_url || undefined
        }
      });

      setTestResult({
        success: result.success,
        message: result.message || (result.success ? 'Connection successful!' : 'Connection failed')
      });

      if (result.success) {
        toast.success('API key test successful!');
      } else {
        toast.error('API key test failed');
      }
    } catch (error: any) {
      setTestResult({
        success: false,
        message: error.message || 'Test failed'
      });
      toast.error('API key test failed');
    } finally {
      setIsTesting(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.api_key.trim()) {
      toast.error('API key is required');
      return;
    }

    if (formData.enabled_models.length === 0) {
      toast.error('Please select at least one model');
      return;
    }

    if (!formData.default_model) {
      toast.error('Please select a default model');
      return;
    }

    try {
      await createProviderMutation.mutateAsync(formData);
      toast.success('Provider added successfully!');
      navigate('/tenant-providers');
    } catch (error: any) {
      toast.error(error.message || 'Failed to add provider');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
          <Link to="/tenant-providers" className="flex items-center hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Model Providers
          </Link>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Add Model Provider</h1>
          <p className="text-muted-foreground mt-2">
            Configure a new AI model provider for your tenant
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <FieldSet>
              <FieldLegend>Model Provider Configuration</FieldLegend>
              <FieldDescription>
                Configure a new AI model provider for your tenant
              </FieldDescription>
              
              <FieldGroup className="gap-4">
                {/* Provider Selection */}
                <Field>
                  <FieldLabel htmlFor="provider">Provider</FieldLabel>
                  <FieldDescription className="text-muted-foreground">
                    Choose the AI model provider you want to configure
                  </FieldDescription>
                  <Select
                    value={formData.provider}
                    onValueChange={handleProviderChange}
                    disabled={providersLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={providersLoading ? "Loading providers..." : "Select provider"} />
                    </SelectTrigger>
                    <SelectContent>
                      {availableProviders?.map((provider) => (
                        <SelectItem key={provider.value} value={provider.value}>
                          <div className="flex items-center space-x-2">
                            <span className="capitalize">{provider.label}</span>
                            <Badge variant="outline" className="text-xs">
                              {provider.value}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <FieldSeparator />

                {/* API Key Configuration */}
                <Field>
                  <FieldLabel htmlFor="api-key">API Key</FieldLabel>
                  <FieldDescription className="text-muted-foreground">
                    Enter your API key for the selected provider
                  </FieldDescription>
                  <div className="relative">
                    <Input
                      id="api-key"
                      type={showApiKey ? "text" : "password"}
                      placeholder="sk-..."
                      value={formData.api_key}
                      onChange={(e) => handleInputChange('api_key', e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowApiKey(!showApiKey)}
                    >
                      {showApiKey ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                  
                  <div className="flex items-center space-x-2 mt-2">
                    <Button
                      variant="outline"
                      onClick={handleTestConnection}
                      disabled={isTesting || !formData.api_key.trim()}
                      className="flex items-center gap-2"
                    >
                      {isTesting ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
                      ) : (
                        <TestTube className="h-4 w-4" />
                      )}
                      {isTesting ? 'Verifying...' : 'Verify API Key'}
                    </Button>

                    {testResult && (
                      <div className={`flex items-center gap-2 text-sm ${
                        testResult.success ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {testResult.success ? (
                          <CheckCircle className="h-4 w-4" />
                        ) : (
                          <XCircle className="h-4 w-4" />
                        )}
                        <span>{testResult.message}</span>
                      </div>
                    )}
                  </div>
                </Field>

                <FieldSeparator />

                {/* Model Configuration - Show fields but inactive until provider is selected */}
                <Field>
                  <FieldLabel>Model Configuration</FieldLabel>
                  <FieldDescription className="text-muted-foreground">
                    Select which models to enable for this provider
                  </FieldDescription>
                  
                  {!isProviderSelected ? (
                    <div className="p-4 border border-dashed border-muted-foreground/25 rounded-lg bg-muted/10">
                      <div className="text-center text-muted-foreground">
                        <Cpu className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">
                          Select a provider above to enable model selection
                        </p>
                      </div>
                    </div>
                  ) : modelsLoading ? (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                      <p className="text-sm text-muted-foreground">Loading models...</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Available Models</Label>
                        <ModelMultiSelect
                          models={availableModels || []}
                          selectedModels={formData.enabled_models}
                          onSelectionChange={(selectedModels) => {
                            setFormData(prev => ({
                              ...prev,
                              enabled_models: selectedModels,
                              // Auto-select default model if none selected or current default not in new selection
                              default_model: selectedModels.length > 0 && 
                                (selectedModels.includes(prev.default_model) || !prev.default_model)
                                ? prev.default_model
                                : selectedModels[0] || ''
                            }));
                          }}
                          disabled={false}
                        />
                        <FieldDescription>
                          Select all models you want to enable for this provider. You can choose different models for different agents later.
                        </FieldDescription>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="default-model">Default Model</Label>
                        <Select
                          value={formData.default_model}
                          onValueChange={handleDefaultModelChange}
                          disabled={formData.enabled_models.length === 0}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={
                              formData.enabled_models.length === 0 
                                ? "Select models first" 
                                : "Choose default model"
                            } />
                          </SelectTrigger>
                          <SelectContent>
                            {formData.enabled_models.map((modelId) => {
                              const model = availableModels?.find(m => m.model_id === modelId);
                              return (
                                <SelectItem key={modelId} value={modelId}>
                                  {model?.display_name || modelId}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                        <FieldDescription>
                          This model will be used as the default when creating new agents with this provider.
                        </FieldDescription>
                      </div>
                    </div>
                  )}
                </Field>
              </FieldGroup>
            </FieldSet>
          </div>

          {/* Sidebar - Preview & Actions */}
          <div className="space-y-6">
            {/* Preview Card */}
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
                <CardDescription>How your provider will appear</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Server className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold capitalize">
                        {formData.provider.replace('_', ' ')}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {formData.endpoint_url || 'Default endpoint'}
                      </p>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Models:</span>
                      <span className="font-medium">{formData.enabled_models.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Default Model:</span>
                      <span className="font-medium">
                        {formData.default_model || 'None'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Default Provider:</span>
                      <span className="font-medium">
                        {formData.is_default_provider ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>

                  {formData.enabled_models.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <span className="text-sm text-muted-foreground">Enabled Models:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {formData.enabled_models.slice(0, 3).map((modelId) => {
                            const model = availableModels?.find(m => m.model_id === modelId);
                            return (
                              <Badge key={modelId} variant="secondary" className="text-xs">
                                {model?.display_name || modelId}
                              </Badge>
                            );
                          })}
                          {formData.enabled_models.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{formData.enabled_models.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleSubmit}
                disabled={!isFormValid || createProviderMutation.isPending}
                className="w-full"
              >
                {createProviderMutation.isPending ? 'Adding...' : 'Add Provider'}
              </Button>
              
              {!isFormValid && (
                <div className="text-sm text-muted-foreground space-y-1">
                  <p className="font-medium">Complete the following to add provider:</p>
                  <ul className="text-xs space-y-1 ml-2">
                    {!formData.provider && <li>• Select a provider</li>}
                    {!formData.api_key.trim() && <li>• Enter API key</li>}
                    {formData.api_key.trim() && !testResult?.success && <li>• Verify API key</li>}
                    {formData.enabled_models.length === 0 && <li>• Select at least one model</li>}
                    {formData.enabled_models.length > 0 && !formData.default_model && <li>• Choose a default model</li>}
                  </ul>
                </div>
              )}
              
              <Button
                variant="outline"
                onClick={() => navigate('/tenant-providers')}
                className="w-full"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
