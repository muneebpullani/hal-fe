import React, { useState, useEffect } from 'react';
import { Button } from '~/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '~/components/ui/collapsible';
import { Bell, BellOff, Settings, ChevronDown, ChevronRight, X, RefreshCw } from 'lucide-react';
import { requestNotificationPermission } from '~/lib/firebase';
import { isSafari, supportsSafariFCM, safariVersion } from '~/lib/firebase';

interface NotificationPermissionPromptProps {
  onPermissionChange?: (permission: NotificationPermission) => void;
  className?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
}

export function NotificationPermissionPrompt({ 
  onPermissionChange, 
  className,
  dismissible = true,
  onDismiss
}: NotificationPermissionPromptProps) {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isRequesting, setIsRequesting] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Browser detection
  const isChrome = /chrome/i.test(navigator.userAgent) && !/edge/i.test(navigator.userAgent);
  const isFirefox = /firefox/i.test(navigator.userAgent);
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  const isEdge = /edge/i.test(navigator.userAgent);

  useEffect(() => {
    // Check current permission status
    if ('Notification' in window) {
      setPermission(Notification.permission);
      
      // Show prompt if permission is default
      if (Notification.permission === 'default') {
        setShowPrompt(true);
      }
    }
  }, []);

  const handleRequestPermission = async () => {
    setIsRequesting(true);
    
    try {
      const newPermission = await requestNotificationPermission();
      setPermission(newPermission);
      setShowPrompt(false);
      
      if (onPermissionChange) {
        onPermissionChange(newPermission);
      }
      
      // Show success/error message
      if (newPermission === 'granted') {
        console.log('✅ Notification permission granted!');
      } else {
        console.log('❌ Notification permission denied');
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
    } finally {
      setIsRequesting(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
  };

  const handleClose = () => {
    setIsDismissed(true);
    onDismiss?.();
  };

  const handleRefreshPermission = () => {
    console.log('🔄 Refreshing notification permission status...');
    // Force a re-check of permission status
    const currentPermission = Notification.permission;
    setPermission(currentPermission);
    console.log('🔄 Updated permission status:', currentPermission);
    
    // If permission is now granted, trigger a page refresh to reinitialize FCM
    if (currentPermission === 'granted') {
      console.log('✅ Permission granted! Refreshing page to reinitialize FCM...');
      window.location.reload();
    }
  };

  const getBrowserInstructions = () => {
    if (isChrome) {
      return {
        browser: 'Chrome',
        steps: [
          'Click the lock icon (🔒) or notification icon (🔔) in the address bar',
          'Select "Allow" for notifications',
          'Refresh the page'
        ]
      };
    } else if (isFirefox) {
      return {
        browser: 'Firefox',
        steps: [
          'Click the shield icon in the address bar',
          'Click "Permissions"',
          'Set "Notifications" to "Allow"',
          'Refresh the page'
        ]
      };
    } else if (isSafari) {
      return {
        browser: 'Safari',
        steps: supportsSafariFCM ? [
          'Go to Safari menu → Preferences (or Settings on iOS)',
          'Click "Websites" tab',
          'Select "Notifications" from the left sidebar',
          'Find this website and set it to "Allow"',
          'Return to this page and click "Refresh Permission Status"',
          'Refresh the page to apply changes'
        ] : [
          'Safari version too old for FCM support',
          'Requires Safari 16.1+ (macOS 16.4+, iOS/iPadOS 16.4+)',
          'Update Safari or use Chrome/Firefox for notifications'
        ]
      };
    } else if (isEdge) {
      return {
        browser: 'Edge',
        steps: [
          'Click the lock icon (🔒) in the address bar',
          'Select "Allow" for notifications',
          'Refresh the page'
        ]
      };
    } else {
      return {
        browser: 'Your Browser',
        steps: [
          'Look for a notification icon in the address bar',
          'Click it and select "Allow" for notifications',
          'Or go to browser settings → Privacy → Notifications',
          'Add this website to allowed sites',
          'Refresh the page'
        ]
      };
    }
  };


  // Don't show anything if dismissed
  if (isDismissed) {
    return null;
  }

  // Don't show anything if notifications are not supported
  if (!('Notification' in window)) {
    return (
      <Alert className="border-border bg-background">
        <BellOff className="h-4 w-4 text-muted-foreground" />
        <AlertDescription className="text-foreground">
          <strong>Notifications Not Supported:</strong> Your browser doesn't support web notifications.
        </AlertDescription>
      </Alert>
    );
  }

  // Safari-specific handling
  if (isSafari && !supportsSafariFCM) {
    return (
      <Alert className="border-border bg-background">
        <BellOff className="h-4 w-4 text-muted-foreground" />
        <AlertDescription className="text-foreground">
          <strong>Safari Version Too Old:</strong> Your Safari version ({safariVersion?.version || 'unknown'}) doesn't support FCM notifications. 
          Requires Safari 16.1+ (macOS 16.4+, iOS/iPadOS 16.4+). 
          <a href="https://firebase.blog/posts/2023/08/fcm-for-safari/" target="_blank" rel="noopener noreferrer" className="underline ml-1 text-primary hover:text-primary/80">
            Learn more
          </a>
        </AlertDescription>
      </Alert>
    );
  }

  // Show permission prompt if permission is default
  if (showPrompt && permission === 'default') {
    return (
      <Card className={`border-border bg-background ${className}`}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-foreground flex items-center space-x-2">
                <Bell className="h-5 w-5" />
                <span>Enable Notifications</span>
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Get real-time updates for chat messages and AI responses
                {isSafari && supportsSafariFCM && (
                  <div className="mt-2 text-sm text-muted-foreground">
                    <strong>Safari Note:</strong> Permission must be requested through user interaction (button click) as required by Safari.
                  </div>
                )}
              </CardDescription>
            </div>
            {dismissible && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="ml-2 h-6 w-6 p-0 text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm text-foreground">
              <strong>Why enable notifications?</strong>
            </p>
            <ul className="text-sm text-muted-foreground space-y-1 ml-4">
              <li>• Get instant alerts for new chat messages</li>
              <li>• Receive AI response notifications</li>
              <li>• Stay updated even when the tab is not active</li>
            </ul>
          </div>
          
          <div className="flex space-x-2">
            <Button 
              onClick={handleRequestPermission}
              disabled={isRequesting}
            >
              <Bell className="w-4 h-4 mr-2" />
              {isRequesting ? 'Requesting...' : 'Enable Notifications'}
            </Button>
            
            <Button 
              variant="outline" 
              onClick={handleDismiss}
            >
              Maybe Later
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Only show when notifications are NOT allowed (denied or default)
  if (permission === 'granted') {
    return null; // Don't show anything when notifications are enabled
  }

  // Show notification prompt for denied permissions
  if (permission === 'denied') {
    return (
      <Alert className={`border-border bg-background ${className}`}>
        <BellOff className="h-4 w-4 text-muted-foreground" />
        <AlertDescription className="text-foreground">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <strong>Notifications Blocked:</strong> You can enable them in your browser settings.
              {isSafari && supportsSafariFCM && (
                <div className="mt-2 text-sm text-muted-foreground">
                  <strong>Safari Note:</strong> Safari requires manual permission changes in browser settings.
                  <br />
                  <strong>After enabling:</strong> Click "Refresh Status" below, then refresh the page.
                </div>
              )}
            </div>
            {dismissible && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="ml-2 h-6 w-6 p-0 text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          
          {/* Safari-specific refresh button */}
          {isSafari && supportsSafariFCM && (
            <div className="mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefreshPermission}
                className="text-foreground border-border hover:bg-muted"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Refresh Permission Status
              </Button>
              <p className="text-xs text-muted-foreground mt-1">
                Click this after enabling notifications in Safari settings
              </p>
            </div>
          )}
          
          <Collapsible open={showInstructions} onOpenChange={setShowInstructions}>
            <CollapsibleTrigger asChild>
              <Button 
                variant="link" 
                className="p-0 h-auto text-foreground underline ml-1 mt-2"
              >
                <Settings className="w-3 h-3 mr-1" />
                How to Enable Notifications
                {showInstructions ? <ChevronDown className="w-3 h-3 ml-1" /> : <ChevronRight className="w-3 h-3 ml-1" />}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-3">
              <div className="bg-muted p-3 rounded-md">
                <h4 className="font-semibold text-foreground mb-2">
                  Instructions for {getBrowserInstructions().browser}:
                </h4>
                <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                  {getBrowserInstructions().steps.map((step, index) => (
                    <li key={index}>{step}</li>
                  ))}
                </ol>
                <div className="mt-3 p-2 bg-muted/50 rounded text-sm text-foreground">
                  <strong>Note:</strong> After enabling notifications, refresh this page to apply the changes.
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </AlertDescription>
      </Alert>
    );
  }

  // This should not be reached since we handle 'granted' above and 'denied' above
  // But keeping as fallback for any edge cases
  return null;
}
