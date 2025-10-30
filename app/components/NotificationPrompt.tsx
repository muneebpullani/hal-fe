import React, { useState, useEffect } from 'react';
import { Button } from '~/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Bell, BellOff, Settings, ExternalLink, RefreshCw } from 'lucide-react';

interface NotificationPromptProps {
  onPermissionGranted?: () => void;
  onPermissionDenied?: () => void;
  className?: string;
}

export const NotificationPrompt: React.FC<NotificationPromptProps> = ({
  onPermissionGranted,
  onPermissionDenied,
  className = ''
}) => {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    setPermission(Notification.permission);
  }, []);

  const requestPermission = async () => {
    if (!('Notification' in window)) {
      console.warn('Notifications not supported in this browser');
      return;
    }

    setIsRequesting(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      
      if (result === 'granted') {
        console.log('✅ Notification permission granted');
        onPermissionGranted?.();
      } else {
        console.warn('❌ Notification permission denied');
        onPermissionDenied?.();
      }
    } catch (error) {
      console.error('❌ Error requesting notification permission:', error);
    } finally {
      setIsRequesting(false);
    }
  };

  const openBrowserSettings = () => {
    // Open browser-specific help pages
    const userAgent = navigator.userAgent.toLowerCase();
    let helpUrl = 'https://support.google.com/chrome/answer/3220216'; // Default to Chrome

    if (userAgent.includes('firefox')) {
      helpUrl = 'https://support.mozilla.org/en-US/kb/push-notifications-firefox';
    } else if (userAgent.includes('safari')) {
      helpUrl = 'https://support.apple.com/guide/safari/notifications-sfri40734/mac';
    } else if (userAgent.includes('edge')) {
      helpUrl = 'https://support.microsoft.com/en-us/microsoft-edge/manage-website-permissions-in-microsoft-edge-0c8a3ba2-7bdf-42c2-9a90-2baa7c043a53';
    }

    window.open(helpUrl, '_blank');
  };

  // Don't show prompt if permission is granted
  if (permission === 'granted') {
    return null;
  }

  // Handle unsupported browsers
  if (!('Notification' in window)) {
    return (
      <Alert className={`border-orange-200 bg-orange-50 ${className}`}>
        <BellOff className="h-4 w-4 text-orange-600" />
        <AlertDescription className="text-orange-800">
          <strong>Notifications not supported:</strong> Your browser doesn't support notifications. 
          Please use a modern browser like Chrome, Firefox, Safari, or Edge.
        </AlertDescription>
      </Alert>
    );
  }

  // Handle denied permission
  if (permission === 'denied') {
    return (
      <Card className={`border-red-200 bg-red-50 ${className}`}>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <BellOff className="h-5 w-5 text-red-600" />
            <CardTitle className="text-red-900 text-lg">Notifications Blocked</CardTitle>
          </div>
          <CardDescription className="text-red-700">
            Notifications are currently blocked for this site. You won't receive real-time updates.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-red-700">
            To enable notifications:
          </p>
          <ol className="text-sm text-red-700 list-decimal list-inside space-y-1 ml-2">
            <li>Click the notification icon in your browser's address bar</li>
            <li>Select "Allow" for notifications</li>
            <li>Refresh this page</li>
          </ol>
          <div className="flex gap-2 pt-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={openBrowserSettings}
              className="border-red-300 text-red-700 hover:bg-red-100"
            >
              <Settings className="h-4 w-4 mr-2" />
              Browser Settings
              <ExternalLink className="h-3 w-3 ml-1" />
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => window.location.reload()}
              className="border-red-300 text-red-700 hover:bg-red-100"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Page
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Handle default permission (show prompt)
  return (
    <Card className={`border-blue-200 bg-blue-50 ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-blue-600" />
          <CardTitle className="text-blue-900 text-lg">Enable Notifications</CardTitle>
        </div>
        <CardDescription className="text-blue-700">
          Get real-time updates about new messages, AI responses, and important events.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-sm text-blue-700">
          <p className="font-medium mb-2">You'll receive notifications for:</p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>New chat messages</li>
            <li>AI responses in playground</li>
            <li>System alerts and updates</li>
          </ul>
        </div>
        <div className="flex gap-2 pt-2">
          <Button 
            onClick={requestPermission}
            disabled={isRequesting}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Bell className="h-4 w-4 mr-2" />
            {isRequesting ? 'Requesting...' : 'Enable Notifications'}
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setPermission('denied')}
            className="border-blue-300 text-blue-700 hover:bg-blue-100"
          >
            Not Now
          </Button>
        </div>
        <p className="text-xs text-blue-600">
          You can change this setting anytime in your browser preferences.
        </p>
      </CardContent>
    </Card>
  );
};

export default NotificationPrompt;

