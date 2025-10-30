import React, { useState } from 'react';
import { Button } from '~/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Badge } from '~/components/ui/badge';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { 
  Bell, 
  BellOff, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  RefreshCw, 
  Settings,
  Info
} from 'lucide-react';
import { useFCMToken } from '~/hooks/fcm/useFCMToken';
import { getFCMErrorStats, getRecentFCMErrors } from '~/utils/errorTracker';

interface FCMStatusProps {
  className?: string;
  showDetails?: boolean;
}

export const FCMStatus: React.FC<FCMStatusProps> = ({ 
  className = '',
  showDetails = false 
}) => {
  const [isExpanded, setIsExpanded] = useState(showDetails);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const {
    token,
    error,
    isLoading,
    isSupported,
    isPermissionGranted,
    isTokenRegistered,
    permissionState,
    retry
  } = useFCMToken();

  const errorStats = getFCMErrorStats();
  const recentErrors = getRecentFCMErrors(5);

  const handleRetry = async () => {
    setIsRefreshing(true);
    try {
      await retry();
    } finally {
      setIsRefreshing(false);
    }
  };

  const getStatusIcon = () => {
    if (isLoading) return <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />;
    if (error) return <XCircle className="h-4 w-4 text-red-500" />;
    if (isTokenRegistered) return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (isPermissionGranted) return <Bell className="h-4 w-4 text-yellow-500" />;
    return <BellOff className="h-4 w-4 text-gray-500" />;
  };

  const getStatusText = () => {
    if (isLoading) return 'Initializing...';
    if (error) return 'Error';
    if (isTokenRegistered) return 'Active';
    if (isPermissionGranted) return 'Permission Granted';
    if (permissionState === 'denied') return 'Permission Denied';
    if (!isSupported) return 'Not Supported';
    return 'Inactive';
  };

  const getStatusColor = () => {
    if (isLoading) return 'bg-blue-100 text-blue-800';
    if (error) return 'bg-red-100 text-red-800';
    if (isTokenRegistered) return 'bg-green-100 text-green-800';
    if (isPermissionGranted) return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <CardTitle className="text-lg">Notification Status</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getStatusColor()}>
              {getStatusText()}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <Info className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <CardDescription>
          {isTokenRegistered 
            ? 'You will receive real-time notifications'
            : 'Notifications are not currently active'
          }
        </CardDescription>
      </CardHeader>

      {isExpanded && (
        <CardContent className="space-y-4">
          {/* Status Details */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Browser Support:</span>
              <span className={`ml-2 ${isSupported ? 'text-green-600' : 'text-red-600'}`}>
                {isSupported ? 'Supported' : 'Not Supported'}
              </span>
            </div>
            <div>
              <span className="font-medium">Permission:</span>
              <span className={`ml-2 ${
                permissionState === 'granted' ? 'text-green-600' : 
                permissionState === 'denied' ? 'text-red-600' : 'text-yellow-600'
              }`}>
                {permissionState}
              </span>
            </div>
            <div>
              <span className="font-medium">Token:</span>
              <span className={`ml-2 ${token ? 'text-green-600' : 'text-red-600'}`}>
                {token ? 'Generated' : 'Not Generated'}
              </span>
            </div>
            <div>
              <span className="font-medium">Registration:</span>
              <span className={`ml-2 ${isTokenRegistered ? 'text-green-600' : 'text-red-600'}`}>
                {isTokenRegistered ? 'Registered' : 'Not Registered'}
              </span>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <Alert className="border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                <strong>Error:</strong> {error}
              </AlertDescription>
            </Alert>
          )}

          {/* Error Statistics */}
          {errorStats.total > 0 && (
            <div className="text-sm">
              <span className="font-medium">Recent Errors:</span>
              <div className="mt-1 space-y-1">
                {Object.entries(errorStats.bySeverity).map(([severity, count]) => (
                  <div key={severity} className="flex justify-between">
                    <span className="capitalize">{severity}:</span>
                    <span className="font-mono">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleRetry}
              disabled={isRefreshing}
              size="sm"
              variant="outline"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Retrying...' : 'Retry'}
            </Button>
          </div>

          {/* Token Preview (Development Only) */}
          {process.env.NODE_ENV === 'development' && token && (
            <details className="text-xs">
              <summary className="cursor-pointer font-medium">Token Preview</summary>
              <pre className="mt-2 p-2 bg-gray-100 rounded overflow-auto max-h-20">
                {token.substring(0, 50)}...
              </pre>
            </details>
          )}
        </CardContent>
      )}
    </Card>
  );
};

export default FCMStatus;
