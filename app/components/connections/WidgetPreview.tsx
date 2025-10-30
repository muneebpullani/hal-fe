/**
 * Widget Preview Component
 * 
 * Live preview of the WebChat widget with customizable appearance
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Eye, 
  Smartphone, 
  Monitor, 
  Tablet,
  MessageSquare,
  X,
  Minimize2,
  Maximize2
} from 'lucide-react';

interface WidgetPreviewProps {
  appearance: {
    primaryColor: string;
    secondaryColor: string;
    position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
    greeting: string;
    showAvatar: boolean;
    avatarUrl?: string;
  };
  businessHours?: {
    enabled: boolean;
    isOnline: boolean;
    offlineMessage: string;
  };
  className?: string;
}

export function WidgetPreview({ appearance, businessHours, className = '' }: WidgetPreviewProps) {
  const [deviceView, setDeviceView] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isWidgetOpen, setIsWidgetOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  
  const getPositionClasses = () => {
    switch (appearance.position) {
      case 'bottom-right':
        return 'bottom-4 right-4';
      case 'bottom-left':
        return 'bottom-4 left-4';
      case 'top-right':
        return 'top-4 right-4';
      case 'top-left':
        return 'top-4 left-4';
      default:
        return 'bottom-4 right-4';
    }
  };
  
  const getDeviceDimensions = () => {
    switch (deviceView) {
      case 'desktop':
        return { width: '100%', height: '600px' };
      case 'tablet':
        return { width: '768px', height: '600px' };
      case 'mobile':
        return { width: '375px', height: '667px' };
      default:
        return { width: '100%', height: '600px' };
    }
  };
  
  const dimensions = getDeviceDimensions();
  const isOnline = businessHours?.enabled ? businessHours.isOnline : true;
  
  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Eye className="h-5 w-5" />
              <span>Widget Preview</span>
            </CardTitle>
            <CardDescription>
              See how your chat widget will look on different devices
            </CardDescription>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant={deviceView === 'desktop' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setDeviceView('desktop')}
            >
              <Monitor className="h-4 w-4" />
            </Button>
            <Button
              variant={deviceView === 'tablet' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setDeviceView('tablet')}
            >
              <Tablet className="h-4 w-4" />
            </Button>
            <Button
              variant={deviceView === 'mobile' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setDeviceView('mobile')}
            >
              <Smartphone className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="border rounded-lg overflow-hidden bg-gray-50">
          {/* Device Frame */}
          <div 
            className="relative bg-white border-b"
            style={{ 
              width: dimensions.width, 
              height: dimensions.height,
              maxWidth: '100%',
              margin: '0 auto'
            }}
          >
            {/* Website Content Simulation */}
            <div className="h-full bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
              <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  Welcome to Our Website
                </h1>
                <p className="text-gray-600 mb-8">
                  This is a preview of how your chat widget will appear on your website. 
                  The widget will be positioned according to your settings and will match 
                  your brand colors.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg font-semibold mb-2">Product Features</h3>
                    <ul className="text-gray-600 space-y-1">
                      <li>• Real-time chat support</li>
                      <li>• AI-powered responses</li>
                      <li>• Multi-platform integration</li>
                    </ul>
                  </div>
                  
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h3 className="text-lg font-semibold mb-2">Contact Us</h3>
                    <p className="text-gray-600">
                      Have questions? Our support team is here to help you 24/7.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Chat Widget */}
            <div className={`absolute ${getPositionClasses()} z-10`}>
              {/* Widget Button */}
              {!isWidgetOpen && (
                <div
                  className="w-14 h-14 rounded-full shadow-lg cursor-pointer flex items-center justify-center transition-all duration-200 hover:scale-105"
                  style={{ backgroundColor: appearance.primaryColor }}
                  onClick={() => setIsWidgetOpen(true)}
                >
                  <MessageSquare className="h-6 w-6 text-white" />
                </div>
              )}
              
              {/* Chat Window */}
              {isWidgetOpen && (
                <div 
                  className="w-80 h-96 bg-white rounded-lg shadow-xl border flex flex-col"
                  style={{ 
                    backgroundColor: appearance.secondaryColor,
                    borderColor: appearance.primaryColor 
                  }}
                >
                  {/* Chat Header */}
                  <div 
                    className="flex items-center justify-between p-4 rounded-t-lg"
                    style={{ backgroundColor: appearance.primaryColor }}
                  >
                    <div className="flex items-center space-x-3">
                      {appearance.showAvatar && (
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                          {appearance.avatarUrl ? (
                            <img 
                              src={appearance.avatarUrl} 
                              alt="Agent" 
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <MessageSquare className="h-4 w-4" style={{ color: appearance.primaryColor }} />
                          )}
                        </div>
                      )}
                      <div>
                        <div className="text-white font-medium">Support Agent</div>
                        <div className="text-xs text-white/80">
                          {isOnline ? 'Online' : 'Offline'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsMinimized(!isMinimized)}
                        className="text-white hover:bg-white/20 h-6 w-6 p-0"
                      >
                        {isMinimized ? (
                          <Maximize2 className="h-3 w-3" />
                        ) : (
                          <Minimize2 className="h-3 w-3" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsWidgetOpen(false)}
                        className="text-white hover:bg-white/20 h-6 w-6 p-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Chat Content */}
                  {!isMinimized && (
                    <div className="flex-1 flex flex-col">
                      {/* Welcome Message */}
                      <div className="p-4 border-b">
                        <div className="text-sm text-gray-600">
                          {isOnline ? appearance.greeting : businessHours?.offlineMessage}
                        </div>
                        {!isOnline && (
                          <Badge variant="outline" className="mt-2">
                            Offline
                          </Badge>
                        )}
                      </div>
                      
                      {/* Chat Messages Area */}
                      <div className="flex-1 p-4 space-y-3 overflow-y-auto">
                        <div className="flex justify-end">
                          <div 
                            className="px-3 py-2 rounded-lg text-sm text-white max-w-xs"
                            style={{ backgroundColor: appearance.primaryColor }}
                          >
                            Hello! I need help with my order.
                          </div>
                        </div>
                        
                        <div className="flex justify-start">
                          <div className="px-3 py-2 rounded-lg text-sm bg-gray-100 text-gray-800 max-w-xs">
                            Hi there! I'd be happy to help you with your order. Can you please provide your order number?
                          </div>
                        </div>
                        
                        <div className="flex justify-end">
                          <div 
                            className="px-3 py-2 rounded-lg text-sm text-white max-w-xs"
                            style={{ backgroundColor: appearance.primaryColor }}
                          >
                            Sure, it's #12345
                          </div>
                        </div>
                      </div>
                      
                      {/* Chat Input */}
                      <div className="p-4 border-t">
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            placeholder="Type your message..."
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            style={{ 
                              focusRingColor: appearance.primaryColor,
                              borderColor: appearance.primaryColor + '40'
                            }}
                          />
                          <Button
                            size="sm"
                            className="px-3 py-2"
                            style={{ backgroundColor: appearance.primaryColor }}
                          >
                            Send
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Preview Info */}
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Preview Settings</div>
              <div className="text-sm text-gray-600">
                Position: {appearance.position} • Device: {deviceView}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div 
                className="w-4 h-4 rounded-full border-2"
                style={{ backgroundColor: appearance.primaryColor }}
              />
              <div 
                className="w-4 h-4 rounded-full border-2"
                style={{ backgroundColor: appearance.secondaryColor }}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}




