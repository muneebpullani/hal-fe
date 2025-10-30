/**
 * WebChat Settings Panel Component
 * 
 * Configuration panel for WebChat widget settings including appearance,
 * domain management, and embed code generation
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Globe, 
  Palette, 
  Code, 
  Copy, 
  Check, 
  Plus, 
  Trash2, 
  Eye,
  Settings,
  Clock,
  MessageSquare
} from 'lucide-react';
import { useUpdatePlatformSettings } from '../../hooks/api/usePlatforms';
import type { PlatformInfo } from '../../types/platforms';

interface WebChatSettingsProps {
  platform: PlatformInfo;
  onSettingsChange?: (settings: any) => void;
}

interface WidgetAppearance {
  primaryColor: string;
  secondaryColor: string;
  position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  greeting: string;
  showAvatar: boolean;
  avatarUrl?: string;
}

interface BusinessHours {
  enabled: boolean;
  timezone: string;
  schedule: {
    [key: string]: {
      enabled: boolean;
      start: string;
      end: string;
    };
  };
  offlineMessage: string;
}

interface DomainWhitelist {
  domains: string[];
  allowAllDomains: boolean;
}

export function WebChatSettings({ platform, onSettingsChange }: WebChatSettingsProps) {
  const [activeTab, setActiveTab] = useState('appearance');
  const [isSaving, setIsSaving] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  
  const updateMutation = useUpdatePlatformSettings();
  
  // Initialize settings from platform config
  const [appearance, setAppearance] = useState<WidgetAppearance>({
    primaryColor: platform.config.branding?.primaryColor || '#007bff',
    secondaryColor: platform.config.branding?.secondaryColor || '#ffffff',
    position: platform.config.branding?.position || 'bottom-right',
    greeting: platform.config.settings?.greeting || 'Hello! How can we help you today?',
    showAvatar: platform.config.branding?.showAvatar || true,
    avatarUrl: platform.config.branding?.avatarUrl || ''
  });
  
  const [businessHours, setBusinessHours] = useState<BusinessHours>({
    enabled: platform.config.settings?.businessHours?.enabled || false,
    timezone: platform.config.settings?.businessHours?.timezone || 'UTC',
    schedule: platform.config.settings?.businessHours?.schedule || {
      monday: { enabled: true, start: '09:00', end: '17:00' },
      tuesday: { enabled: true, start: '09:00', end: '17:00' },
      wednesday: { enabled: true, start: '09:00', end: '17:00' },
      thursday: { enabled: true, start: '09:00', end: '17:00' },
      friday: { enabled: true, start: '09:00', end: '17:00' },
      saturday: { enabled: false, start: '09:00', end: '17:00' },
      sunday: { enabled: false, start: '09:00', end: '17:00' }
    },
    offlineMessage: platform.config.settings?.businessHours?.offlineMessage || 'We are currently offline. Please leave a message and we will get back to you soon.'
  });
  
  const [domainWhitelist, setDomainWhitelist] = useState<DomainWhitelist>({
    domains: platform.config.settings?.domains || [],
    allowAllDomains: platform.config.settings?.allowAllDomains || false
  });
  
  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      const settings = {
        branding: appearance,
        settings: {
          ...businessHours,
          domains: domainWhitelist.domains,
          allowAllDomains: domainWhitelist.allowAllDomains
        }
      };
      
      await updateMutation.mutateAsync({
        platformId: platform.id,
        request: { config: settings }
      });
      
      onSettingsChange?.(settings);
    } finally {
      setIsSaving(false);
    }
  };
  
  const generateEmbedCode = () => {
    const tenantSlug = platform.config.chatbox_id || 'your-tenant';
    const settings = {
      primaryColor: appearance.primaryColor,
      position: appearance.position,
      greeting: appearance.greeting,
      showAvatar: appearance.showAvatar,
      avatarUrl: appearance.avatarUrl
    };
    
    return `<!-- WebChat Widget -->
<script>
  window.webChatConfig = ${JSON.stringify(settings, null, 2)};
</script>
<script src="https://your-domain.com/webchat/widget.js" data-tenant="${tenantSlug}"></script>`;
  };
  
  const copyEmbedCode = async () => {
    try {
      await navigator.clipboard.writeText(generateEmbedCode());
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch (error) {
      console.error('Failed to copy embed code:', error);
    }
  };
  
  const addDomain = () => {
    setDomainWhitelist(prev => ({
      ...prev,
      domains: [...prev.domains, '']
    }));
  };
  
  const removeDomain = (index: number) => {
    setDomainWhitelist(prev => ({
      ...prev,
      domains: prev.domains.filter((_, i) => i !== index)
    }));
  };
  
  const updateDomain = (index: number, domain: string) => {
    setDomainWhitelist(prev => ({
      ...prev,
      domains: prev.domains.map((d, i) => i === index ? domain : d)
    }));
  };
  
  const weekDays = [
    { key: 'monday', label: 'Monday' },
    { key: 'tuesday', label: 'Tuesday' },
    { key: 'wednesday', label: 'Wednesday' },
    { key: 'thursday', label: 'Thursday' },
    { key: 'friday', label: 'Friday' },
    { key: 'saturday', label: 'Saturday' },
    { key: 'sunday', label: 'Sunday' }
  ];
  
  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="domains">Domains</TabsTrigger>
          <TabsTrigger value="hours">Business Hours</TabsTrigger>
          <TabsTrigger value="embed">Embed Code</TabsTrigger>
        </TabsList>
        
        {/* Appearance Settings */}
        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Palette className="h-5 w-5" />
                <span>Widget Appearance</span>
              </CardTitle>
              <CardDescription>
                Customize the look and feel of your chat widget
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="primary-color">Primary Color</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      id="primary-color"
                      type="color"
                      value={appearance.primaryColor}
                      onChange={(e) => setAppearance(prev => ({ ...prev, primaryColor: e.target.value }))}
                      className="w-16 h-10 p-1"
                    />
                    <Input
                      value={appearance.primaryColor}
                      onChange={(e) => setAppearance(prev => ({ ...prev, primaryColor: e.target.value }))}
                      className="flex-1"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="secondary-color">Secondary Color</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      id="secondary-color"
                      type="color"
                      value={appearance.secondaryColor}
                      onChange={(e) => setAppearance(prev => ({ ...prev, secondaryColor: e.target.value }))}
                      className="w-16 h-10 p-1"
                    />
                    <Input
                      value={appearance.secondaryColor}
                      onChange={(e) => setAppearance(prev => ({ ...prev, secondaryColor: e.target.value }))}
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="position">Widget Position</Label>
                <select
                  id="position"
                  value={appearance.position}
                  onChange={(e) => setAppearance(prev => ({ ...prev, position: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="top-right">Top Right</option>
                  <option value="top-left">Top Left</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="greeting">Welcome Message</Label>
                <Textarea
                  id="greeting"
                  value={appearance.greeting}
                  onChange={(e) => setAppearance(prev => ({ ...prev, greeting: e.target.value }))}
                  placeholder="Enter your welcome message..."
                  rows={3}
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="show-avatar"
                  checked={appearance.showAvatar}
                  onChange={(e) => setAppearance(prev => ({ ...prev, showAvatar: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="show-avatar">Show Agent Avatar</Label>
              </div>
              
              {appearance.showAvatar && (
                <div className="space-y-2">
                  <Label htmlFor="avatar-url">Avatar URL</Label>
                  <Input
                    id="avatar-url"
                    value={appearance.avatarUrl}
                    onChange={(e) => setAppearance(prev => ({ ...prev, avatarUrl: e.target.value }))}
                    placeholder="https://example.com/avatar.png"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Domain Management */}
        <TabsContent value="domains" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="h-5 w-5" />
                <span>Domain Whitelist</span>
              </CardTitle>
              <CardDescription>
                Control which domains can display your chat widget
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="allow-all-domains"
                  checked={domainWhitelist.allowAllDomains}
                  onChange={(e) => setDomainWhitelist(prev => ({ ...prev, allowAllDomains: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="allow-all-domains">Allow all domains</Label>
              </div>
              
              {!domainWhitelist.allowAllDomains && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Allowed Domains</Label>
                    <Button size="sm" onClick={addDomain}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Domain
                    </Button>
                  </div>
                  
                  {domainWhitelist.domains.map((domain, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <Input
                        value={domain}
                        onChange={(e) => updateDomain(index, e.target.value)}
                        placeholder="example.com"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeDomain(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  
                  {domainWhitelist.domains.length === 0 && (
                    <p className="text-sm text-gray-500">
                      No domains configured. Add domains to restrict widget access.
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Business Hours */}
        <TabsContent value="hours" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Business Hours</span>
              </CardTitle>
              <CardDescription>
                Set your availability and offline message
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="enable-business-hours"
                  checked={businessHours.enabled}
                  onChange={(e) => setBusinessHours(prev => ({ ...prev, enabled: e.target.checked }))}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="enable-business-hours">Enable business hours</Label>
              </div>
              
              {businessHours.enabled && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="timezone">Timezone</Label>
                    <select
                      id="timezone"
                      value={businessHours.timezone}
                      onChange={(e) => setBusinessHours(prev => ({ ...prev, timezone: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">Eastern Time</option>
                      <option value="America/Chicago">Central Time</option>
                      <option value="America/Denver">Mountain Time</option>
                      <option value="America/Los_Angeles">Pacific Time</option>
                      <option value="Europe/London">London</option>
                      <option value="Europe/Paris">Paris</option>
                      <option value="Asia/Tokyo">Tokyo</option>
                    </select>
                  </div>
                  
                  <div className="space-y-3">
                    <Label>Weekly Schedule</Label>
                    {weekDays.map((day) => (
                      <div key={day.key} className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2 w-24">
                          <input
                            type="checkbox"
                            checked={businessHours.schedule[day.key].enabled}
                            onChange={(e) => setBusinessHours(prev => ({
                              ...prev,
                              schedule: {
                                ...prev.schedule,
                                [day.key]: { ...prev.schedule[day.key], enabled: e.target.checked }
                              }
                            }))}
                            className="rounded border-gray-300"
                          />
                          <Label className="text-sm">{day.label}</Label>
                        </div>
                        
                        {businessHours.schedule[day.key].enabled && (
                          <div className="flex items-center space-x-2">
                            <Input
                              type="time"
                              value={businessHours.schedule[day.key].start}
                              onChange={(e) => setBusinessHours(prev => ({
                                ...prev,
                                schedule: {
                                  ...prev.schedule,
                                  [day.key]: { ...prev.schedule[day.key], start: e.target.value }
                                }
                              }))}
                              className="w-32"
                            />
                            <span className="text-sm text-gray-500">to</span>
                            <Input
                              type="time"
                              value={businessHours.schedule[day.key].end}
                              onChange={(e) => setBusinessHours(prev => ({
                                ...prev,
                                schedule: {
                                  ...prev.schedule,
                                  [day.key]: { ...prev.schedule[day.key], end: e.target.value }
                                }
                              }))}
                              className="w-32"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="offline-message">Offline Message</Label>
                    <Textarea
                      id="offline-message"
                      value={businessHours.offlineMessage}
                      onChange={(e) => setBusinessHours(prev => ({ ...prev, offlineMessage: e.target.value }))}
                      placeholder="We are currently offline..."
                      rows={3}
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Embed Code */}
        <TabsContent value="embed" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Code className="h-5 w-5" />
                <span>Embed Code</span>
              </CardTitle>
              <CardDescription>
                Copy and paste this code into your website to display the chat widget
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Widget Embed Code</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyEmbedCode}
                    className={copiedCode ? 'bg-green-50 border-green-200' : ''}
                  >
                    {copiedCode ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy Code
                      </>
                    )}
                  </Button>
                </div>
                
                <Textarea
                  value={generateEmbedCode()}
                  readOnly
                  rows={8}
                  className="font-mono text-sm bg-gray-50"
                />
              </div>
              
              <Alert>
                <MessageSquare className="h-4 w-4" />
                <AlertDescription>
                  <strong>Installation Instructions:</strong>
                  <ol className="list-decimal list-inside mt-2 space-y-1">
                    <li>Copy the embed code above</li>
                    <li>Paste it before the closing &lt;/body&gt; tag on your website</li>
                    <li>The widget will appear on your website with the configured appearance</li>
                    <li>Test the widget to ensure it's working correctly</li>
                  </ol>
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSaveSettings}
          disabled={isSaving || updateMutation.isPending}
        >
          {isSaving || updateMutation.isPending ? (
            <>
              <Settings className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Check className="h-4 w-4 mr-2" />
              Save Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}




