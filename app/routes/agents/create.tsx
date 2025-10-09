import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { ArrowLeft, Briefcase, Save } from 'lucide-react';
import { ToolsSelector } from '../../components/agents/ToolsSelector';
import { DataSourcesSelector } from '../../components/agents/DataSourcesSelector';
import { AgentPreview } from '../../components/agents/AgentPreview';

interface AgentFormData {
  name: string;
  description: string;
  systemPrompt: string;
  selectedTools: string[];
  selectedDataSources: string[];
}



export default function CreateAgent() {
  const [formData, setFormData] = useState<AgentFormData>({
    name: '',
    description: '',
    systemPrompt: '',
    selectedTools: [],
    selectedDataSources: []
  });

  const [loading, setLoading] = useState(false);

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

  const handleCreateAgent = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      console.log('Creating agent:', formData);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Redirect to agents page after creation
      window.location.href = '/agents';
    } catch (error) {
      console.error('Error creating agent:', error);
    } finally {
      setLoading(false);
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
    return formData.name.trim() && formData.description.trim();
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
          <p className="text-muted-foreground mt-2">
            Configure your AI agent with tools and data sources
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
                  Define your agent's identity and purpose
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
                    placeholder="Define the agent's behavior, personality, and instructions..."
                    rows={4}
                    value={formData.systemPrompt}
                    onChange={(e) => handleInputChange('systemPrompt', e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground">
                    This prompt will guide how your agent behaves and responds to users.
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
            />
          </div>

          {/* Right Column - Preview */}
          <div className="space-y-6">
            {/* Preview Card */}
            <AgentPreview
              name={formData.name}
              description={formData.description}
              selectedTools={formData.selectedTools}
              selectedDataSources={formData.selectedDataSources}
            />

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleCreateAgent}
                disabled={!isFormValid() || loading}
                className="w-full"
              >
                {loading ? 'Creating...' : 'Create Agent'}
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
          Error Loading Create Agent Page
        </h1>
        <p className="text-gray-600 mb-8">
          We encountered an error while loading the create agent page. Please try again.
        </p>
        <Button asChild>
          <Link to="/agents">Back to Agents</Link>
        </Button>
      </div>
    </div>
  );
}

