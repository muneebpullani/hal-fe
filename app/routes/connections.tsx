import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Switch } from '../components/ui/switch';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from '../components/ui/field';
import { 
  Plus, 
  RefreshCw, 
  Settings, 
  Users, 
  MessageSquare, 
  Globe, 
  ExternalLink,
  Instagram, 
  Facebook,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { Spinner } from '../components/ui/spinner';
import { usePlatforms } from '../hooks/api/usePlatforms';
import { useWebchatStatus, useEnableWebchat, useAssignWebchatAgent, useUnassignWebchatAgent } from '../hooks/api/useWebchat';
import { useAgents } from '../hooks/api/useAgents';
import { useTenant } from '../contexts/tenant/TenantProvider';
import { useUserState } from '../hooks/api/useTenants';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import type { PlatformInfo, PlatformType, PlatformStatus } from '../types/platforms';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('CONNECTIONS');

// Custom WhatsApp icon component
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
  </svg>
);

const PLATFORM_ICONS = {
  web_chat: Globe,
  whatsapp: WhatsAppIcon,
  instagram: Instagram,
  messenger: Facebook,
} as const;

const PLATFORM_DISPLAY_INFO = {
  web_chat: {
    name: 'Web Chat',
    description: 'Embed chat widget on your website',
    color: 'blue',
  },
  whatsapp: {
    name: 'WhatsApp',
    description: 'Connect via WhatsApp Business API',
    color: 'green',
  },
  instagram: {
    name: 'Instagram',
    description: 'Respond to Instagram messages',
    color: 'pink',
  },
  messenger: {
    name: 'Messenger',
    description: 'Handle Facebook Messenger',
    color: 'blue',
  },
} as const;

export default function Connections() {
  const navigate = useNavigate();
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformInfo | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [hasChanges, setHasChanges] = useState(false);
  const [optimisticUpdates, setOptimisticUpdates] = useState<Record<string, boolean>>({});
  
  const { data: platformsData, isLoading, error, refetch } = usePlatforms();
  const { data: agentsData, isLoading: isLoadingAgents } = useAgents();
  const { data: userState } = useUserState();
  
  // Webchat-specific hooks
  const { data: webchatStatus, isLoading: isLoadingWebchat, refetch: refetchWebchat, error: webchatError } = useWebchatStatus();
  
  const enableWebchatMutation = useEnableWebchat();
  const assignWebchatAgentMutation = useAssignWebchatAgent();
  const unassignWebchatAgentMutation = useUnassignWebchatAgent();
  
  // Get current tenant for URL generation
  const { currentTenant } = useTenant();
  
  // Always show default platforms, merge with API data
  const defaultPlatforms: PlatformInfo[] = [
    {
      id: 'web_chat',
      name: 'Web Chat',
      type: 'web_chat',
      status: 'connected',
      enabled: true,
      health: 'healthy',
      config: {},
      agent_id: undefined,
    },
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      type: 'whatsapp',
      status: 'disconnected',
      enabled: false,
      health: 'unknown',
      config: {},
      agent_id: undefined,
    },
    {
      id: 'instagram',
      name: 'Instagram',
      type: 'instagram',
      status: 'disconnected',
      enabled: false,
      health: 'unknown',
      config: {},
      agent_id: undefined,
    },
    {
      id: 'messenger',
      name: 'Messenger',
      type: 'messenger',
      status: 'disconnected',
      enabled: false,
      health: 'unknown',
      config: {},
      agent_id: undefined,
    },
  ];

  // Merge API data with default platforms
  const apiPlatforms = platformsData?.platforms || [];
  
  const platforms = defaultPlatforms.map(defaultPlatform => {
    let mergedPlatform = { ...defaultPlatform };
    
    // For webchat, use ONLY webchat-specific data (ignore generic platform data)
    if (defaultPlatform.type === 'web_chat') {
      if (webchatStatus) {
        // Map webchat status to platform status
        let platformStatus: PlatformStatus = 'disconnected';
        if (webchatStatus.status === 'connected') {
          platformStatus = 'connected';
        } else if (webchatStatus.status === 'not_configured') {
          platformStatus = 'disconnected';
        }
        
        mergedPlatform = {
          ...defaultPlatform,
          enabled: webchatStatus.enabled,
          status: platformStatus,
          agent_id: webchatStatus.agent_id || undefined,
          config: webchatStatus.config || {}
        };
      }
    } else {
      // For other platforms, use generic platform data
      const apiPlatform = apiPlatforms.find(p => p.type === defaultPlatform.type);
      if (apiPlatform) {
        mergedPlatform = { ...defaultPlatform, ...apiPlatform };
      }
    }
    
    // Apply optimistic updates
    if (optimisticUpdates[defaultPlatform.type] !== undefined) {
      mergedPlatform = { ...mergedPlatform, enabled: optimisticUpdates[defaultPlatform.type] };
    }
    
    return mergedPlatform;
  });

  const agents = agentsData || [];

  // Get current platform data (either selected or webchat default)
  const currentPlatform = selectedPlatform 
    ? platforms.find(p => p.type === selectedPlatform.type) || selectedPlatform
    : platforms.find(p => p.type === 'web_chat') || platforms[0];

  // Auto-select webchat platform if none selected
  React.useEffect(() => {
    if (!selectedPlatform && platforms.length > 0) {
      const webChatPlatform = platforms.find(p => p.type === 'web_chat');
      if (webChatPlatform) {
        setSelectedPlatform(webChatPlatform);
      } else {
        setSelectedPlatform(platforms[0]);
      }
    }
  }, [platforms.length]); // Only depend on platforms.length, not the entire platforms array

  // Update selectedAgentId when selectedPlatform changes (only if no user changes)
  React.useEffect(() => {
    if (selectedPlatform && !hasChanges) {
      setSelectedAgentId(currentPlatform.agent_id || 'none');
    }
  }, [selectedPlatform, currentPlatform, hasChanges]);

  // Clear optimistic updates when API data changes
  React.useEffect(() => {
    if (webchatStatus) {
      setOptimisticUpdates({});
    }
  }, [webchatStatus]);


  const handleAgentSelection = (agentId: string) => {
    setSelectedAgentId(agentId);
    setHasChanges(true);
  };

  const handleToggleEnabled = async (enabled: boolean) => {
    if (!selectedPlatform) {
      return;
    }

    // Set optimistic update immediately
    setOptimisticUpdates(prev => {
      const newUpdates = { ...prev, [selectedPlatform.type]: enabled };
      return newUpdates;
    });

    try {
      // Use webchat-specific endpoints for webchat platform
      if (selectedPlatform.type === 'web_chat') {
        if (enabled) {
          // Enable webchat with default configuration
          await enableWebchatMutation.mutateAsync({
            enabled: true,
            config: {
              welcome_message: 'Welcome! How can we help you today?',
              theme: {
                primary_color: '#3B82F6',
                secondary_color: '#1E40AF'
              },
              features: {
                file_upload: true,
                typing_indicator: true,
                read_receipts: true
              }
            }
          });
        } else {
          // Disable webchat
          await enableWebchatMutation.mutateAsync({
            enabled: false
          });
        }
      } else {
        // For other platforms, show a message that they're not implemented yet
        toast.info(`${selectedPlatform.name} platform is not implemented yet`);
        return;
      }
      
      // Show success toast
      toast.success(`Platform ${enabled ? 'enabled' : 'disabled'} successfully`);
      
    } catch (error: any) {
      // Show error toast
      toast.error(`Failed to ${enabled ? 'enable' : 'disable'} platform: ${error?.message || 'Unknown error'}`);
      
      // Clear optimistic update on error
      setOptimisticUpdates(prev => {
        const newUpdates = { ...prev };
        delete newUpdates[selectedPlatform.type];
        return newUpdates;
      });
    }
  };

  const handleSaveChanges = async () => {
    if (!selectedPlatform || !hasChanges) return;

    try {
      if (selectedPlatform.type === 'web_chat') {
        // Use webchat-specific endpoints for agent assignment
        if (selectedAgentId === 'none') {
          // Unassign agent
          await unassignWebchatAgentMutation.mutateAsync();
        } else {
          // Assign agent
          await assignWebchatAgentMutation.mutateAsync(selectedAgentId);
        }
      } else {
        // For other platforms, show a message that they're not implemented yet
        toast.info(`${selectedPlatform.name} platform is not implemented yet`);
        return;
      }
      setHasChanges(false);
    } catch (error: any) {
      toast.error(error?.response?.data?.detail || 'Failed to update agent assignment');
    }
  };

  const handleCancelChanges = () => {
    if (selectedPlatform) {
      setSelectedAgentId(selectedPlatform.agent_id || 'none');
      setHasChanges(false);
    }
  };



  if (isLoading || isLoadingWebchat) {
    return (
      <div className="flex h-[calc(100vh-4rem)]">
        {/* Sidebar Skeleton */}
        <div className="w-80 border-r bg-muted/10 p-4">
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
        {/* Main Content Skeleton */}
        <div className="flex-1 p-6">
          <div className="space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3 animate-pulse"></div>
            <div className="h-64 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Failed to load platforms</h3>
          <p className="text-muted-foreground mb-4">
            There was an error loading your platform connections.
          </p>
          <Button onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <div className="w-80 border-r bg-muted/10 p-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Platforms</h2>
            <Button variant="outline" size="sm" onClick={() => {
              refetch();
              refetchWebchat();
            }}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
          
          <FieldSeparator />
          
          {/* Platform List */}
          <div className="space-y-2">
            {platforms.map((platform) => {
              const displayInfo = PLATFORM_DISPLAY_INFO[platform.type as PlatformType];
              const Icon = PLATFORM_ICONS[platform.type as PlatformType];
              const isSelected = selectedPlatform?.id === platform.id;
              const isWebChat = platform.type === 'web_chat';
              const isDisabled = !isWebChat;
              
              return (
                <div
                  key={platform.id}
                  className={`p-3 rounded-lg transition-colors ${
                    isDisabled 
                      ? 'opacity-50 cursor-not-allowed' 
                      : isSelected 
                        ? 'bg-primary/10 border border-primary/20 cursor-pointer' 
                        : 'hover:bg-muted/50 cursor-pointer'
                  }`}
                  onClick={() => !isDisabled && setSelectedPlatform(platform)}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg bg-${displayInfo.color}-100`}>
                      {platform.type === 'whatsapp' ? (
                        <WhatsAppIcon className={`h-5 w-5 text-${displayInfo.color}-600`} />
                      ) : (
                        <Icon className={`h-5 w-5 text-${displayInfo.color}-600`} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-sm truncate">
                          {displayInfo.name}
                        </h3>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {displayInfo.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        {selectedPlatform ? (
          <div className="space-y-6">
            {/* Header */}
            <div>
              <h1 className="text-2xl font-bold">
                {PLATFORM_DISPLAY_INFO[currentPlatform.type as PlatformType].name}
              </h1>
              <p className="text-muted-foreground">
                {PLATFORM_DISPLAY_INFO[currentPlatform.type as PlatformType].description}
              </p>
            </div>

            {/* Platform Configuration using Field components */}
            <FieldSet>
              <FieldGroup className="gap-3">
                {/* Enabled Toggle */}
                <Field orientation="horizontal">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="enabled-toggle"
                      checked={currentPlatform.enabled}
                      onCheckedChange={(checked) => {
                        handleToggleEnabled(checked);
                      }}
                      disabled={enableWebchatMutation.isPending}
                      className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300"
                    />
                    <FieldLabel htmlFor="enabled-toggle">
                      {currentPlatform.enabled ? "Enabled" : "Disabled"}
                    </FieldLabel>
                  </div>
                </Field>

                <FieldSeparator />

                {/* Webchat URL */}
                <Field>
                  <FieldLabel htmlFor="webchat-url">Webchat URL</FieldLabel>
                  <FieldDescription>
                    Use this URL to embed the chat widget on your website
                  </FieldDescription>
                  
                  <div className="flex items-center space-x-2">
                    <Badge 
                      variant="secondary" 
                      className="font-mono text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 cursor-pointer max-w-xs"
                      onClick={() => {
                        const url = `${window.location.protocol}//${window.location.host}/${currentTenant?.slug || 'tenant-slug'}/chat`;
                        navigator.clipboard.writeText(url);
                        toast.success('URL copied to clipboard');
                      }}
                    >
                      <span className="truncate">
                        {`${window.location.protocol}//${window.location.host}/${currentTenant?.slug || 'tenant-slug'}/chat`}
                      </span>
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const url = `${window.location.protocol}//${window.location.host}/${currentTenant?.slug || 'tenant-slug'}/chat`;
                        window.open(url, '_blank');
                      }}
                      aria-label="Open webchat URL in new window"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </div>
                </Field>

                <FieldSeparator />

                {/* Agent Assignment */}
                <Field>
                  <FieldLabel htmlFor="agent-select">Assigned Agent</FieldLabel>
                  <FieldDescription>
                    Select which agent will handle messages from this platform
                  </FieldDescription>
                  
                  {isLoadingAgents ? (
                    <div className="flex items-center space-x-2">
                      <Spinner className="size-4" />
                      <span className="text-sm text-muted-foreground">Loading agents...</span>
                    </div>
                  ) : (
                    <Select
                      value={selectedAgentId}
                      onValueChange={handleAgentSelection}
                      disabled={
                        assignWebchatAgentMutation.isPending ||
                        unassignWebchatAgentMutation.isPending
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select an agent" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Agent</SelectItem>
                        {agents.map((agent) => (
                          <SelectItem key={agent.agent_id} value={agent.agent_id}>
                            {agent.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </Field>

                {/* Error Display */}
                {currentPlatform.error_message && (
                  <>
                    <FieldSeparator />
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <AlertCircle className="h-4 w-4 text-red-500" />
                        <span className="text-sm text-red-700">{currentPlatform.error_message}</span>
                      </div>
                    </div>
                  </>
                )}

                <FieldSeparator />

                {/* Action Buttons */}
                <Field orientation="horizontal">
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        refetch();
                        refetchWebchat();
                      }}
                      disabled={
                        assignWebchatAgentMutation.isPending ||
                        unassignWebchatAgentMutation.isPending
                      }
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh
                    </Button>
                    {hasChanges && (
                      <Button 
                        variant="outline" 
                        onClick={handleCancelChanges}
                        disabled={
                          assignWebchatAgentMutation.isPending ||
                          unassignWebchatAgentMutation.isPending
                        }
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    )}
                  </div>
                  <Button 
                    onClick={handleSaveChanges}
                    disabled={
                      !hasChanges || 
                      assignWebchatAgentMutation.isPending ||
                      unassignWebchatAgentMutation.isPending
                    }
                  >
                    {assignWebchatAgentMutation.isPending || unassignWebchatAgentMutation.isPending ? (
                      <>
                        <Spinner className="size-4 mr-2" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Update
                      </>
                    )}
                  </Button>
                </Field>
              </FieldGroup>
            </FieldSet>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Globe className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Select a Platform</h3>
              <p className="text-muted-foreground">
                Choose a platform from the sidebar to view its configuration and settings.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}