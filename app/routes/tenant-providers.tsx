/**
 * Tenant Provider Management Page
 * 
 * Main page for managing tenant model provider configurations:
 * - List all configured providers
 * - Add new providers
 * - Edit existing provider configurations
 * - Test provider connections
 * - Manage enabled models per provider
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '~/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Badge } from '~/components/ui/badge';
import { Separator } from '~/components/ui/separator';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('TENANT_PROVIDERS');
import { 
  Plus, 
  Settings, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  ArrowLeft,
  Server,
  Key,
  Cpu
} from 'lucide-react';
import { useTenantProviders } from '~/hooks/api/useTenantProviders';
import { useModelProviders } from '~/hooks/api/useTenantProviders';
import { toast } from 'sonner';

export default function TenantProvidersPage() {
  const navigate = useNavigate();
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  
  const { 
    data: providers, 
    isLoading: providersLoading, 
    error: providersError,
    refetch: refetchProviders 
  } = useTenantProviders();

  const { 
    data: availableProviders, 
    isLoading: availableProvidersLoading 
  } = useModelProviders();

  const handleAddProvider = () => {
    navigate('/tenant-providers/add');
  };

  const handleEditProvider = (provider: string) => {
    navigate(`/tenant-providers/${provider}/edit`);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'degraded':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'down':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string, isDefault: boolean) => {
    // Only show "Default" badge for default providers, hide all other status badges
    if (isDefault) {
      return <Badge variant="default" className="bg-blue-100 text-blue-800">Default</Badge>;
    }
    
    // Don't show any badge for non-default providers
    return null;
  };

  if (providersLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading providers...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (providersError) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-foreground mb-2">Error Loading Providers</h2>
              <p className="text-muted-foreground mb-4">{providersError.message}</p>
              <Button onClick={() => refetchProviders()} variant="outline">
                Try Again
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
          <Link to="/dashboard" className="flex items-center hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Dashboard
          </Link>
        </div>

        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Model Providers</h1>
              <p className="text-muted-foreground mt-2">
                Manage your AI model provider configurations and API keys
              </p>
            </div>
            <Button onClick={handleAddProvider} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Provider
            </Button>
          </div>
        </div>


        {/* Providers List */}
        <div className="space-y-6">

          {providers && providers.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {providers.map((provider) => (
                <Card 
                  key={provider.provider} 
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedProvider === provider.provider ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedProvider(
                    selectedProvider === provider.provider ? null : provider.provider
                  )}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                          <Server className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg capitalize">
                            {provider.provider.replace('_', ' ')}
                          </CardTitle>
                          <CardDescription>
                            {provider.endpoint_url || 'Default endpoint'}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusBadge(provider.status, provider.is_default_provider)}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="space-y-4">
                      {/* Provider Details */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Models:</span>
                          <div className="font-medium">{provider.enabled_models.length}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Default Model:</span>
                          <div className="font-medium">{provider.default_model || 'None'}</div>
                        </div>
                      </div>

                      {/* Enabled Models */}
                      {provider.enabled_models.length > 0 && (
                        <div>
                          <span className="text-sm text-muted-foreground">Enabled Models:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {provider.enabled_models.slice(0, 3).map((model) => (
                              <Badge key={model} variant="secondary" className="text-xs">
                                {model}
                              </Badge>
                            ))}
                            {provider.enabled_models.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{provider.enabled_models.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}


                      <Separator />

                      {/* Action Buttons */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditProvider(provider.provider);
                            }}
                          >
                            <Settings className="h-4 w-4 mr-1" />
                            Configure
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Server className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Providers Configured</h3>
                <p className="text-muted-foreground text-center mb-6 max-w-md">
                  You haven't configured any model providers yet. Add your first provider to start using AI models.
                </p>
                <Button onClick={handleAddProvider} className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add Your First Provider
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
