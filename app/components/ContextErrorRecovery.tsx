import React, { useEffect, useState } from 'react';
import { Button } from '~/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { RefreshCw, AlertTriangle, Globe } from 'lucide-react';

interface ContextErrorRecoveryProps {
  error: Error;
  onRetry: () => void;
  onReload: () => void;
}

export function ContextErrorRecovery({ error, onRetry, onReload }: ContextErrorRecoveryProps) {
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  const isContextError = error.message.includes('must be used within');

  const handleRetry = async () => {
    setIsRetrying(true);
    setRetryCount(prev => prev + 1);
    
    // Wait a bit before retrying
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    try {
      onRetry();
    } catch (err) {
      console.error('Retry failed:', err);
    } finally {
      setIsRetrying(false);
    }
  };

  const handleReload = () => {
    onReload();
    window.location.reload();
  };

  useEffect(() => {
    // Auto-retry for Safari context errors
    if (isSafari && isContextError && retryCount < 3) {
      const timer = setTimeout(() => {
        handleRetry();
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [isSafari, isContextError, retryCount]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-orange-600" />
          </div>
          <CardTitle className="text-xl">Application Error</CardTitle>
          <CardDescription>
            {isSafari ? 'Safari Browser Compatibility Issue' : 'Context Provider Error'}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Safari-specific warning */}
          {isSafari && (
            <Alert className="border-orange-200 bg-orange-50">
              <Globe className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-orange-800">
                <strong>Safari Browser Detected:</strong> Safari has known compatibility issues with React context providers. 
                This is a temporary issue that usually resolves on refresh.
              </AlertDescription>
            </Alert>
          )}

          {/* Error details */}
          <div className="bg-gray-100 p-3 rounded-md">
            <p className="text-sm text-gray-600 font-mono">
              {error.message}
            </p>
          </div>

          {/* Recovery actions */}
          <div className="space-y-2">
            <Button 
              onClick={handleRetry} 
              disabled={isRetrying || retryCount >= 3}
              className="w-full"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isRetrying ? 'animate-spin' : ''}`} />
              {isRetrying ? 'Retrying...' : `Retry (${retryCount}/3)`}
            </Button>
            
            <Button 
              variant="outline" 
              onClick={handleReload}
              className="w-full"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Reload Page
            </Button>
          </div>

          {/* Browser recommendations */}
          {isSafari && (
            <div className="text-center text-sm text-gray-500">
              <p>For the best experience, consider using:</p>
              <div className="flex justify-center space-x-4 mt-2">
                <span className="text-blue-600">Chrome</span>
                <span className="text-orange-600">Firefox</span>
                <span className="text-blue-500">Edge</span>
              </div>
            </div>
          )}

          {/* Auto-retry status */}
          {isSafari && isContextError && retryCount < 3 && (
            <div className="text-center text-sm text-gray-500">
              <p>Auto-retrying in 2 seconds...</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
