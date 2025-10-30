/**
 * Connection Modal Component
 * 
 * Modal for connecting platforms with platform-specific configuration forms
 */

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Alert, AlertDescription } from '../ui/alert';
import { Loader2, AlertCircle, CheckCircle, ExternalLink } from 'lucide-react';
import { useConnectPlatform } from '../../hooks/api/usePlatforms';
import { PLATFORM_REQUIREMENTS } from '../../types/platforms';
import { WebChatSettings } from './WebChatSettings';
import { WidgetPreview } from './WidgetPreview';
import { EmbedCodeGenerator } from './EmbedCodeGenerator';
import type { PlatformInfo, PlatformType } from '../../types/platforms';

interface ConnectionModalProps {
  platform: PlatformInfo | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (platform: PlatformInfo) => void;
}

export function ConnectionModal({ platform, open, onOpenChange, onSuccess }: ConnectionModalProps) {
  const [activeTab, setActiveTab] = useState('config');
  const [config, setConfig] = useState<Record<string, any>>({});
  const [agentId, setAgentId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [webChatSettings, setWebChatSettings] = useState<any>(null);
  
  const connectMutation = useConnectPlatform();
  
  if (!platform) return null;
  
  const platformType = platform.type as PlatformType;
  const requirements = PLATFORM_REQUIREMENTS[platformType];
  
  const handleConfigChange = (key: string, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    // Clear error when user starts typing
    if (errors[key]) {
      setErrors(prev => ({ ...prev, [key]: '' }));
    }
  };
  
  const validateConfig = () => {
    const newErrors: Record<string, string> = {};
    
    // Check required fields
    for (const field of requirements.required) {
      if (!config[field] || config[field].trim() === '') {
        newErrors[field] = `${field} is required`;
      }
    }
    
    // Platform-specific validation
    if (platformType === 'whatsapp') {
      if (config.access_token && !config.access_token.startsWith('EAA')) {
        newErrors.access_token = 'Invalid WhatsApp access token format';
      }
    }
    
    if (platformType === 'instagram' || platformType === 'messenger') {
      if (config.page_id && !/^\d+$/.test(config.page_id)) {
        newErrors.page_id = 'Page ID must be numeric';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleConnect = async () => {
    if (!validateConfig()) {
      return;
    }
    
    try {
      const result = await connectMutation.mutateAsync({
        platformId: platform.id,
        request: {
          config,
          agent_id: agentId || undefined,
          enabled: true
        }
      });
      
      onSuccess?.(platform);
      onOpenChange(false);
      
      // Reset form
      setConfig({});
      setAgentId('');
      setErrors({});
      setActiveTab('config');
    } catch (error) {
      // Error handling is done by the mutation hook
    }
  };
  
  const handleCancel = () => {
    onOpenChange(false);
    setConfig({});
    setAgentId('');
    setErrors({});
    setActiveTab('config');
  };
  
  const renderConfigForm = () => {
    switch (platformType) {
      case 'web_chat':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="domain">Domain (Optional)</Label>
              <Input
                id="domain"
                placeholder="example.com"
                value={config.domain || ''}
                onChange={(e) => handleConfigChange('domain', e.target.value)}
              />
              <p className="text-sm text-gray-500">
                Add your website domain to restrict chat widget access
              </p>
            </div>
          </div>
        );
        
      case 'whatsapp':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="access_token">Access Token *</Label>
              <Textarea
                id="access_token"
                placeholder="EAAxxxxxxxxxxxxx"
                value={config.access_token || ''}
                onChange={(e) => handleConfigChange('access_token', e.target.value)}
                className={errors.access_token ? 'border-red-500' : ''}
              />
              {errors.access_token && (
                <p className="text-sm text-red-600">{errors.access_token}</p>
              )}
              <p className="text-sm text-gray-500">
                Get your access token from WhatsApp Business API
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="waba_id">WhatsApp Business Account ID (Optional)</Label>
              <Input
                id="waba_id"
                placeholder="123456789012345"
                value={config.waba_id || ''}
                onChange={(e) => handleConfigChange('waba_id', e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone_number_id">Phone Number ID (Optional)</Label>
              <Input
                id="phone_number_id"
                placeholder="123456789012345"
                value={config.phone_number_id || ''}
                onChange={(e) => handleConfigChange('phone_number_id', e.target.value)}
              />
            </div>
          </div>
        );
        
      case 'instagram':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="access_token">Access Token *</Label>
              <Textarea
                id="access_token"
                placeholder="IGQVJxxxxxxxxxxxxx"
                value={config.access_token || ''}
                onChange={(e) => handleConfigChange('access_token', e.target.value)}
                className={errors.access_token ? 'border-red-500' : ''}
              />
              {errors.access_token && (
                <p className="text-sm text-red-600">{errors.access_token}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="page_id">Page ID *</Label>
              <Input
                id="page_id"
                placeholder="123456789012345"
                value={config.page_id || ''}
                onChange={(e) => handleConfigChange('page_id', e.target.value)}
                className={errors.page_id ? 'border-red-500' : ''}
              />
              {errors.page_id && (
                <p className="text-sm text-red-600">{errors.page_id}</p>
              )}
            </div>
          </div>
        );
        
      case 'messenger':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="access_token">Access Token *</Label>
              <Textarea
                id="access_token"
                placeholder="EAAxxxxxxxxxxxxx"
                value={config.access_token || ''}
                onChange={(e) => handleConfigChange('access_token', e.target.value)}
                className={errors.access_token ? 'border-red-500' : ''}
              />
              {errors.access_token && (
                <p className="text-sm text-red-600">{errors.access_token}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="page_id">Page ID *</Label>
              <Input
                id="page_id"
                placeholder="123456789012345"
                value={config.page_id || ''}
                onChange={(e) => handleConfigChange('page_id', e.target.value)}
                className={errors.page_id ? 'border-red-500' : ''}
              />
              {errors.page_id && (
                <p className="text-sm text-red-600">{errors.page_id}</p>
              )}
            </div>
          </div>
        );
        
      default:
        return <div>Configuration not available for this platform</div>;
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Connect {platform.name}</DialogTitle>
          <DialogDescription>
            Configure your {platform.name} integration to start receiving messages
          </DialogDescription>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="config">Configuration</TabsTrigger>
            <TabsTrigger value="agent">Agent Assignment</TabsTrigger>
            {platformType === 'web_chat' && (
              <>
                <TabsTrigger value="settings">Widget Settings</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
              </>
            )}
          </TabsList>
          
          <TabsContent value="config" className="space-y-4">
            {requirements.required.length > 0 && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Required fields: {requirements.required.join(', ')}
                </AlertDescription>
              </Alert>
            )}
            
            {renderConfigForm()}
          </TabsContent>
          
          <TabsContent value="agent" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="agent_id">Assign Agent (Optional)</Label>
              <Input
                id="agent_id"
                placeholder="agent_support"
                value={agentId}
                onChange={(e) => setAgentId(e.target.value)}
              />
              <p className="text-sm text-gray-500">
                Leave empty to assign later or use the default agent
              </p>
            </div>
          </TabsContent>
          
          {/* WebChat-specific tabs */}
          {platformType === 'web_chat' && (
            <>
              <TabsContent value="settings" className="space-y-4">
                <WebChatSettings
                  platform={platform}
                  onSettingsChange={setWebChatSettings}
                />
              </TabsContent>
              
              <TabsContent value="preview" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <WidgetPreview
                    appearance={webChatSettings?.branding || {
                      primaryColor: '#007bff',
                      secondaryColor: '#ffffff',
                      position: 'bottom-right',
                      greeting: 'Hello! How can we help you today?',
                      showAvatar: true
                    }}
                    businessHours={webChatSettings?.settings?.businessHours}
                  />
                  
                  <EmbedCodeGenerator
                    platform={platform}
                    appearance={webChatSettings?.branding || {
                      primaryColor: '#007bff',
                      secondaryColor: '#ffffff',
                      position: 'bottom-right',
                      greeting: 'Hello! How can we help you today?',
                      showAvatar: true
                    }}
                  />
                </div>
              </TabsContent>
            </>
          )}
        </Tabs>
        
        <div className="flex justify-end space-x-2 pt-4">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button 
            onClick={handleConnect}
            disabled={connectMutation.isPending}
          >
            {connectMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Connect Platform
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
