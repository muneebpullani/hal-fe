import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Separator } from '../ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Bot, Zap, Globe, X } from 'lucide-react';

interface CreateAgentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAgentCreated?: (agent: any) => void;
}

interface InternalAgentForm {
  name: string;
  description: string;
  labels: string[];
  model_configuration: {
    provider: string;
    model_id: string;
  };
  system_prompts: {
    base: string;
  };
  tools: Array<{ id: string; mode: string }>;
}

interface ExternalAgentForm {
  name: string;
  description: string;
  labels: string[];
  endpoint: string;
  vendor: string;
  region: string;
}

type AgentType = 'internal' | 'external';

export function CreateAgentModal({ open, onOpenChange, onAgentCreated }: CreateAgentModalProps) {
  const [agentType, setAgentType] = useState<AgentType>('internal');
  const [loading, setLoading] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Form state
  const [internalForm, setInternalForm] = useState<InternalAgentForm>({
    name: '',
    description: '',
    labels: [],
    model_configuration: {
      provider: 'openai',
      model_id: 'gpt-3.5-turbo'
    },
    system_prompts: {
      base: ''
    },
    tools: []
  });

  const [externalForm, setExternalForm] = useState<ExternalAgentForm>({
    name: '',
    description: '',
    labels: [],
    endpoint: '',
    vendor: '',
    region: 'us-east-1'
  });

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});
    
    try {
      const payload = agentType === 'internal' ? {
        name: internalForm.name,
        engine: 'local',
        description: internalForm.description,
        labels: internalForm.labels,
        model_configuration: internalForm.model_configuration,
        system_prompts: internalForm.system_prompts,
        tools: internalForm.tools
      } : {
        name: externalForm.name,
        engine: 'external',
        description: externalForm.description,
        labels: externalForm.labels,
        endpoint: externalForm.endpoint,
        vendor: externalForm.vendor,
        region: externalForm.region
      };

      // TODO: Replace with actual API call
      console.log('Creating agent:', payload);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onAgentCreated?.(payload);
      onOpenChange(false);
      
      // Reset form
      setInternalForm({
        name: '',
        description: '',
        labels: [],
        model_configuration: {
          provider: 'openai',
          model_id: 'gpt-3.5-turbo'
        },
        system_prompts: {
          base: ''
        },
        tools: []
      });
      setExternalForm({
        name: '',
        description: '',
        labels: [],
        endpoint: '',
        vendor: '',
        region: 'us-east-1'
      });
    } catch (error) {
      console.error('Error creating agent:', error);
      setErrors({ submit: 'Failed to create agent. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const addLabel = (label: string) => {
    if (label.trim() && !internalForm.labels.includes(label.trim())) {
      const newLabels = [...internalForm.labels, label.trim()];
      setInternalForm(prev => ({ ...prev, labels: newLabels }));
      setExternalForm(prev => ({ ...prev, labels: newLabels }));
      setNewLabel('');
    }
  };

  const removeLabel = (labelToRemove: string) => {
    const newLabels = internalForm.labels.filter(label => label !== labelToRemove);
    setInternalForm(prev => ({ ...prev, labels: newLabels }));
    setExternalForm(prev => ({ ...prev, labels: newLabels }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (agentType === 'internal') {
      if (!internalForm.name.trim()) {
        newErrors.name = 'Name is required';
      }
      if (!internalForm.description.trim()) {
        newErrors.description = 'Description is required';
      }
      if (internalForm.name.trim().length < 3) {
        newErrors.name = 'Name must be at least 3 characters';
      }
    } else {
      if (!externalForm.name.trim()) {
        newErrors.name = 'Name is required';
      }
      if (!externalForm.description.trim()) {
        newErrors.description = 'Description is required';
      }
      if (!externalForm.endpoint.trim()) {
        newErrors.endpoint = 'Endpoint is required';
      }
      if (!externalForm.vendor.trim()) {
        newErrors.vendor = 'Vendor is required';
      }
      if (externalForm.name.trim().length < 3) {
        newErrors.name = 'Name must be at least 3 characters';
      }
      if (externalForm.endpoint.trim() && !isValidUrl(externalForm.endpoint)) {
        newErrors.endpoint = 'Please enter a valid URL';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const isFormValid = () => {
    if (agentType === 'internal') {
      return internalForm.name.trim() && internalForm.description.trim() && 
             internalForm.name.trim().length >= 3;
    } else {
      return externalForm.name.trim() && externalForm.description.trim() && 
             externalForm.endpoint.trim() && externalForm.vendor.trim() &&
             externalForm.name.trim().length >= 3 && isValidUrl(externalForm.endpoint);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Agent</DialogTitle>
          <DialogDescription>
            Create a new AI agent to handle specific tasks and workflows.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Agent Type Selection */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Agent Type</Label>
            <div className="grid grid-cols-2 gap-4">
              <Card 
                className={`cursor-pointer transition-colors ${
                  agentType === 'internal' ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setAgentType('internal')}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-2">
                    <Bot className="h-5 w-5 text-primary" />
                    <CardTitle className="text-lg">Internal Agent</CardTitle>
                  </div>
                  <CardDescription>
                    Local AI agent with custom model configuration and tools
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card 
                className={`cursor-pointer transition-colors ${
                  agentType === 'external' ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setAgentType('external')}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-2">
                    <Globe className="h-5 w-5 text-primary" />
                    <CardTitle className="text-lg">External Agent</CardTitle>
                  </div>
                  <CardDescription>
                    External API agent that calls third-party services
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>

          <Separator />

          {/* Basic Information */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Basic Information</Label>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  placeholder="Enter agent name"
                  value={agentType === 'internal' ? internalForm.name : externalForm.name}
                  onChange={(e) => {
                    if (agentType === 'internal') {
                      setInternalForm(prev => ({ ...prev, name: e.target.value }));
                    } else {
                      setExternalForm(prev => ({ ...prev, name: e.target.value }));
                    }
                    // Clear error when user starts typing
                    if (errors.name) {
                      setErrors(prev => ({ ...prev, name: '' }));
                    }
                  }}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe what this agent does"
                  rows={3}
                  value={agentType === 'internal' ? internalForm.description : externalForm.description}
                  onChange={(e) => {
                    if (agentType === 'internal') {
                      setInternalForm(prev => ({ ...prev, description: e.target.value }));
                    } else {
                      setExternalForm(prev => ({ ...prev, description: e.target.value }));
                    }
                    // Clear error when user starts typing
                    if (errors.description) {
                      setErrors(prev => ({ ...prev, description: '' }));
                    }
                  }}
                />
                {errors.description && (
                  <p className="text-sm text-destructive">{errors.description}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="labels">Labels</Label>
                <div className="flex gap-2">
                  <Input
                    id="labels"
                    placeholder="Add a label"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addLabel(newLabel);
                      }
                    }}
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => addLabel(newLabel)}
                    disabled={!newLabel.trim()}
                  >
                    Add
                  </Button>
                </div>
                {internalForm.labels.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {internalForm.labels.map((label, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-1">
                        {label}
                        <X 
                          className="h-3 w-3 cursor-pointer" 
                          onClick={() => removeLabel(label)}
                        />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Type-Specific Configuration */}
          <div className="space-y-4">
            <Label className="text-base font-medium">
              {agentType === 'internal' ? 'Model Configuration' : 'External Configuration'}
            </Label>

            {agentType === 'internal' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="provider">Provider</Label>
                    <Select
                      value={internalForm.model_configuration.provider}
                      onValueChange={(value) => 
                        setInternalForm(prev => ({
                          ...prev,
                          model_configuration: {
                            ...prev.model_configuration,
                            provider: value
                          }
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="openai">OpenAI</SelectItem>
                        <SelectItem value="anthropic">Anthropic</SelectItem>
                        <SelectItem value="google">Google</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="model">Model</Label>
                    <Select
                      value={internalForm.model_configuration.model_id}
                      onValueChange={(value) => 
                        setInternalForm(prev => ({
                          ...prev,
                          model_configuration: {
                            ...prev.model_configuration,
                            model_id: value
                          }
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                        <SelectItem value="gpt-4">GPT-4</SelectItem>
                        <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="system-prompt">System Prompt</Label>
                  <Textarea
                    id="system-prompt"
                    placeholder="Enter the system prompt for this agent"
                    rows={3}
                    value={internalForm.system_prompts.base}
                    onChange={(e) => 
                      setInternalForm(prev => ({
                        ...prev,
                        system_prompts: {
                          ...prev.system_prompts,
                          base: e.target.value
                        }
                      }))
                    }
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="endpoint">Endpoint *</Label>
                  <Input
                    id="endpoint"
                    placeholder="https://api.example.com/chat"
                    value={externalForm.endpoint}
                    onChange={(e) => {
                      setExternalForm(prev => ({ ...prev, endpoint: e.target.value }));
                      // Clear error when user starts typing
                      if (errors.endpoint) {
                        setErrors(prev => ({ ...prev, endpoint: '' }));
                      }
                    }}
                  />
                  {errors.endpoint && (
                    <p className="text-sm text-destructive">{errors.endpoint}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vendor">Vendor *</Label>
                    <Input
                      id="vendor"
                      placeholder="example-vendor"
                      value={externalForm.vendor}
                      onChange={(e) => {
                        setExternalForm(prev => ({ ...prev, vendor: e.target.value }));
                        // Clear error when user starts typing
                        if (errors.vendor) {
                          setErrors(prev => ({ ...prev, vendor: '' }));
                        }
                      }}
                    />
                    {errors.vendor && (
                      <p className="text-sm text-destructive">{errors.vendor}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="region">Region</Label>
                    <Select
                      value={externalForm.region}
                      onValueChange={(value) => 
                        setExternalForm(prev => ({ ...prev, region: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="us-east-1">US East 1</SelectItem>
                        <SelectItem value="us-west-2">US West 2</SelectItem>
                        <SelectItem value="eu-west-1">EU West 1</SelectItem>
                        <SelectItem value="ap-southeast-1">AP Southeast 1</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {errors.submit && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
            <p className="text-sm text-destructive">{errors.submit}</p>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!isFormValid() || loading}
          >
            {loading ? 'Creating...' : 'Create Agent'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
