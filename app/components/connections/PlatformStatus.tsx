/**
 * Platform Status Component
 * 
 * Displays platform connection status with health indicators
 */

import { Badge } from '../ui/badge';
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Loader2,
  Wifi,
  WifiOff
} from 'lucide-react';
import type { PlatformStatus, PlatformHealth } from '../../types/platforms';

interface PlatformStatusProps {
  status: PlatformStatus;
  health: PlatformHealth;
  connected: boolean;
  lastCheck?: string;
  errorMessage?: string;
  className?: string;
}

const STATUS_CONFIG = {
  connected: {
    label: 'Connected',
    color: 'bg-green-100 text-green-800 border-green-200',
    icon: CheckCircle,
    iconColor: 'text-green-600'
  },
  disconnected: {
    label: 'Disconnected',
    color: 'bg-gray-100 text-gray-800 border-gray-200',
    icon: XCircle,
    iconColor: 'text-gray-600'
  },
  error: {
    label: 'Error',
    color: 'bg-red-100 text-red-800 border-red-200',
    icon: AlertCircle,
    iconColor: 'text-red-600'
  },
  connecting: {
    label: 'Connecting',
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    icon: Loader2,
    iconColor: 'text-yellow-600'
  }
} as const;

const HEALTH_CONFIG = {
  healthy: {
    label: 'Healthy',
    color: 'text-green-600',
    icon: CheckCircle
  },
  degraded: {
    label: 'Degraded',
    color: 'text-yellow-600',
    icon: AlertCircle
  },
  error: {
    label: 'Error',
    color: 'text-red-600',
    icon: XCircle
  },
  unknown: {
    label: 'Unknown',
    color: 'text-gray-600',
    icon: WifiOff
  }
} as const;

export function PlatformStatus({ 
  status, 
  health, 
  connected, 
  lastCheck, 
  errorMessage,
  className = '' 
}: PlatformStatusProps) {
  const statusConfig = STATUS_CONFIG[status];
  const healthConfig = HEALTH_CONFIG[health];
  
  const StatusIcon = statusConfig.icon;
  const HealthIcon = healthConfig.icon;
  
  const formatLastCheck = (timestamp?: string) => {
    if (!timestamp) return 'Never';
    
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays}d ago`;
    } catch {
      return 'Unknown';
    }
  };
  
  return (
    <div className={`space-y-3 ${className}`}>
      {/* Connection Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1">
            {connected ? (
              <Wifi className="h-4 w-4 text-green-600" />
            ) : (
              <WifiOff className="h-4 w-4 text-gray-400" />
            )}
            <span className="text-sm font-medium">
              {connected ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>
        
        <Badge 
          variant="outline" 
          className={statusConfig.color}
        >
          <div className="flex items-center space-x-1">
            <StatusIcon 
              className={`h-3 w-3 ${statusConfig.iconColor} ${
                status === 'connecting' ? 'animate-spin' : ''
              }`} 
            />
            <span className="text-xs">{statusConfig.label}</span>
          </div>
        </Badge>
      </div>
      
      {/* Health Status */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-600">Health</span>
        <div className="flex items-center space-x-1">
          <HealthIcon className={`h-3 w-3 ${healthConfig.color}`} />
          <span className={`text-xs ${healthConfig.color}`}>
            {healthConfig.label}
          </span>
        </div>
      </div>
      
      {/* Last Check */}
      {lastCheck && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Last Check</span>
          <span className="text-xs text-gray-500">
            {formatLastCheck(lastCheck)}
          </span>
        </div>
      )}
      
      {/* Error Message */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3">
          <div className="flex items-start space-x-2">
            <AlertCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <div className="text-sm font-medium text-red-800">Connection Error</div>
              <div className="text-xs text-red-600 mt-1">{errorMessage}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Compact status indicator for use in lists or cards
 */
export function PlatformStatusIndicator({ 
  status, 
  health, 
  className = '' 
}: Pick<PlatformStatusProps, 'status' | 'health' | 'className'>) {
  const statusConfig = STATUS_CONFIG[status];
  const StatusIcon = statusConfig.icon;
  
  return (
    <div className={`flex items-center space-x-1 ${className}`}>
      <StatusIcon 
        className={`h-3 w-3 ${statusConfig.iconColor} ${
          status === 'connecting' ? 'animate-spin' : ''
        }`} 
      />
      <span className={`text-xs ${statusConfig.color.replace('bg-', 'text-').replace('border-', '')}`}>
        {statusConfig.label}
      </span>
    </div>
  );
}

/**
 * Health indicator dot
 */
export function PlatformHealthDot({ 
  health, 
  className = '' 
}: Pick<PlatformStatusProps, 'health' | 'className'>) {
  const healthConfig = HEALTH_CONFIG[health];
  const HealthIcon = healthConfig.icon;
  
  return (
    <HealthIcon 
      className={`h-2 w-2 ${healthConfig.color} ${className}`} 
      title={`Health: ${healthConfig.label}`}
    />
  );
}




