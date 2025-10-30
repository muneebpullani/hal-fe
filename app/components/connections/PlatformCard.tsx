/**
 * Platform Card Component
 * 
 * Displays a platform card with status, stats, and action buttons
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Globe, 
  MessageSquare, 
  Instagram, 
  Facebook, 
  Settings, 
  MoreVertical,
  CheckCircle,
  XCircle,
  AlertCircle,
  Phone,
  MessageCircle
} from 'lucide-react';
import { Spinner } from '../ui/spinner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { PLATFORM_DISPLAY_INFO } from '../../types/platforms';
import type { PlatformInfo, PlatformType } from '../../types/platforms';
import { useConnectPlatform, useDisconnectPlatform, useTogglePlatform } from '../../hooks/api/usePlatforms';

interface PlatformCardProps {
  platform: PlatformInfo;
  onConfigure?: (platform: PlatformInfo) => void;
  onAssignAgent?: (platform: PlatformInfo) => void;
}

// Custom WhatsApp icon component
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
  </svg>
);

const PLATFORM_ICONS = {
  web_chat: Globe,
  whatsapp: MessageCircle, // Fallback icon (not used due to custom rendering)
  instagram: Instagram,
  messenger: Facebook,
} as const;

const STATUS_COLORS = {
  connected: 'bg-green-100 text-green-800 border-green-200',
  disconnected: 'bg-gray-100 text-gray-800 border-gray-200',
  error: 'bg-red-100 text-red-800 border-red-200',
  connecting: 'bg-yellow-100 text-yellow-800 border-yellow-200',
} as const;

const HEALTH_COLORS = {
  healthy: 'text-green-500',
  degraded: 'text-yellow-500',
  error: 'text-red-500',
  unknown: 'text-gray-500',
} as const;

export function PlatformCard({ platform, onConfigure, onAssignAgent }: PlatformCardProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  
  const connectMutation = useConnectPlatform();
  const disconnectMutation = useDisconnectPlatform();
  const toggleMutation = useTogglePlatform();
  
  const Icon = PLATFORM_ICONS[platform.type as PlatformType];
  const displayInfo = PLATFORM_DISPLAY_INFO[platform.type as PlatformType];
  
  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      await connectMutation.mutateAsync({
        platformId: platform.id,
        request: {
          config: {},
          enabled: true
        }
      });
    } finally {
      setIsConnecting(false);
    }
  };
  
  const handleDisconnect = async () => {
    await disconnectMutation.mutateAsync(platform.id);
  };
  
  const handleToggle = async () => {
    await toggleMutation.mutateAsync({
      platformId: platform.id,
      enabled: !platform.enabled
    });
  };
  
  const getStatusIcon = () => {
    if (isConnecting || connectMutation.isPending) {
      return <Spinner className="size-4" />;
    }
    
    switch (platform.status) {
      case 'connected':
        return <CheckCircle className="h-4 w-4" />;
      case 'error':
        return <AlertCircle className="h-4 w-4" />;
      case 'disconnected':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Spinner className="size-4" />;
    }
  };
  
  const getHealthIcon = () => {
    const className = `h-3 w-3 ${HEALTH_COLORS[platform.health]}`;
    switch (platform.health) {
      case 'healthy':
        return <CheckCircle className={className} />;
      case 'degraded':
        return <AlertCircle className={className} />;
      case 'error':
        return <XCircle className={className} />;
      default:
        return <div className={`${className} rounded-full bg-current`} />;
    }
  };
  
  return (
    <Card className="relative overflow-hidden hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg bg-${displayInfo.color}-100`}>
              {platform.type === 'whatsapp' ? (
                <WhatsAppIcon className={`h-6 w-6 text-${displayInfo.color}-600`} />
              ) : (
                <Icon className={`h-6 w-6 text-${displayInfo.color}-600`} />
              )}
            </div>
            <div>
              <CardTitle className="text-lg">{displayInfo.name}</CardTitle>
              <CardDescription className="text-sm">
                {displayInfo.description}
              </CardDescription>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onConfigure?.(platform)}>
                <Settings className="h-4 w-4 mr-2" />
                Configure
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAssignAgent?.(platform)}>
                <MessageSquare className="h-4 w-4 mr-2" />
                Assign Agent
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleToggle}>
                {platform.enabled ? 'Disable' : 'Enable'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Status and Health */}
        <div className="flex items-center justify-between">
          <Badge 
            variant="outline" 
            className={STATUS_COLORS[platform.status]}
          >
            <div className="flex items-center space-x-1">
              {getStatusIcon()}
              <span className="capitalize">{platform.status}</span>
            </div>
          </Badge>
          
          <div className="flex items-center space-x-1">
            {getHealthIcon()}
            <span className={`text-xs capitalize ${HEALTH_COLORS[platform.health]}`}>
              {platform.health}
            </span>
          </div>
        </div>
        
        {/* Stats */}
        {platform.stats && (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {platform.stats.active_chats}
              </div>
              <div className="text-gray-500">Active Chats</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {platform.stats.response_time_avg ? `${platform.stats.response_time_avg}s` : 'N/A'}
              </div>
              <div className="text-gray-500">Avg Response</div>
            </div>
          </div>
        )}
        
        {/* Agent Assignment */}
        {platform.agent_id && (
          <div className="text-sm">
            <div className="text-gray-500">Assigned Agent</div>
            <div className="font-medium">{platform.agent_id}</div>
          </div>
        )}
        
        {/* Error Message */}
        {platform.error_message && (
          <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
            {platform.error_message}
          </div>
        )}
        
        {/* Action Buttons */}
        <div className="flex space-x-2">
          {platform.status === 'disconnected' ? (
            <Button 
              onClick={handleConnect}
              disabled={isConnecting || connectMutation.isPending}
              className="flex-1"
            >
              {isConnecting || connectMutation.isPending ? (
                <>
                  <Spinner className="size-4 mr-2" />
                  Connecting...
                </>
              ) : (
                'Connect'
              )}
            </Button>
          ) : (
            <Button 
              variant="outline"
              onClick={handleDisconnect}
              disabled={disconnectMutation.isPending}
              className="flex-1"
            >
              {disconnectMutation.isPending ? (
                <>
                  <Spinner className="size-4 mr-2" />
                  Disconnecting...
                </>
              ) : (
                'Disconnect'
              )}
            </Button>
          )}
          
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onConfigure?.(platform)}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
