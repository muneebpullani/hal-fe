/**
 * Embed Code Generator Component
 * 
 * Generates and validates embed code for WebChat widget installation
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { 
  Code, 
  Copy, 
  Check, 
  Download, 
  ExternalLink, 
  AlertCircle,
  CheckCircle,
  Info,
  Globe,
  Settings
} from 'lucide-react';
import type { PlatformInfo } from '../../types/platforms';

interface EmbedCodeGeneratorProps {
  platform: PlatformInfo;
  appearance: {
    primaryColor: string;
    secondaryColor: string;
    position: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
    greeting: string;
    showAvatar: boolean;
    avatarUrl?: string;
  };
  className?: string;
}

interface CodeTemplate {
  name: string;
  description: string;
  code: string;
  framework: string;
}

export function EmbedCodeGenerator({ platform, appearance, className = '' }: EmbedCodeGeneratorProps) {
  const [selectedTemplate, setSelectedTemplate] = useState('basic');
  const [customDomain, setCustomDomain] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  
  const tenantSlug = platform.config.chatbox_id || 'your-tenant';
  
  const codeTemplates: Record<string, CodeTemplate> = {
    basic: {
      name: 'Basic HTML',
      description: 'Simple HTML implementation',
      framework: 'HTML',
      code: `<!-- WebChat Widget -->
<script>
  window.webChatConfig = {
    tenant: '${tenantSlug}',
    primaryColor: '${appearance.primaryColor}',
    position: '${appearance.position}',
    greeting: '${appearance.greeting}',
    showAvatar: ${appearance.showAvatar},
    ${appearance.avatarUrl ? `avatarUrl: '${appearance.avatarUrl}',` : ''}
  };
</script>
<script src="https://your-domain.com/webchat/widget.js"></script>`
    },
    react: {
      name: 'React Component',
      description: 'React component implementation',
      framework: 'React',
      code: `import { useEffect } from 'react';

export function WebChatWidget() {
  useEffect(() => {
    // Load WebChat script
    const script = document.createElement('script');
    script.src = 'https://your-domain.com/webchat/widget.js';
    script.async = true;
    
    // Set configuration
    window.webChatConfig = {
      tenant: '${tenantSlug}',
      primaryColor: '${appearance.primaryColor}',
      position: '${appearance.position}',
      greeting: '${appearance.greeting}',
      showAvatar: ${appearance.showAvatar},
      ${appearance.avatarUrl ? `avatarUrl: '${appearance.avatarUrl}',` : ''}
    };
    
    document.head.appendChild(script);
    
    return () => {
      document.head.removeChild(script);
    };
  }, []);
  
  return null;
}`
    },
    nextjs: {
      name: 'Next.js',
      description: 'Next.js implementation with dynamic import',
      framework: 'Next.js',
      code: `import { useEffect } from 'react';
import Script from 'next/script';

export function WebChatWidget() {
  useEffect(() => {
    window.webChatConfig = {
      tenant: '${tenantSlug}',
      primaryColor: '${appearance.primaryColor}',
      position: '${appearance.position}',
      greeting: '${appearance.greeting}',
      showAvatar: ${appearance.showAvatar},
      ${appearance.avatarUrl ? `avatarUrl: '${appearance.avatarUrl}',` : ''}
    };
  }, []);
  
  return (
    <Script
      src="https://your-domain.com/webchat/widget.js"
      strategy="afterInteractive"
    />
  );
}`
    },
    vue: {
      name: 'Vue.js',
      description: 'Vue.js component implementation',
      framework: 'Vue.js',
      code: `<template>
  <div></div>
</template>

<script>
export default {
  name: 'WebChatWidget',
  mounted() {
    // Load WebChat script
    const script = document.createElement('script');
    script.src = 'https://your-domain.com/webchat/widget.js';
    script.async = true;
    
    // Set configuration
    window.webChatConfig = {
      tenant: '${tenantSlug}',
      primaryColor: '${appearance.primaryColor}',
      position: '${appearance.position}',
      greeting: '${appearance.greeting}',
      showAvatar: ${appearance.showAvatar},
      ${appearance.avatarUrl ? `avatarUrl: '${appearance.avatarUrl}',` : ''}
    };
    
    document.head.appendChild(script);
  },
  beforeUnmount() {
    // Cleanup if needed
  }
};
</script>`
    }
  };
  
  const currentTemplate = codeTemplates[selectedTemplate];
  
  useEffect(() => {
    validateConfiguration();
  }, [appearance, platform]);
  
  const validateConfiguration = () => {
    const errors: string[] = [];
    
    // Validate colors
    if (!appearance.primaryColor || !appearance.primaryColor.match(/^#[0-9A-F]{6}$/i)) {
      errors.push('Primary color must be a valid hex color');
    }
    
    if (!appearance.secondaryColor || !appearance.secondaryColor.match(/^#[0-9A-F]{6}$/i)) {
      errors.push('Secondary color must be a valid hex color');
    }
    
    // Validate greeting
    if (!appearance.greeting || appearance.greeting.trim().length === 0) {
      errors.push('Welcome message cannot be empty');
    }
    
    // Validate avatar URL if provided
    if (appearance.showAvatar && appearance.avatarUrl) {
      try {
        new URL(appearance.avatarUrl);
      } catch {
        errors.push('Avatar URL must be a valid URL');
      }
    }
    
    // Validate tenant slug
    if (!tenantSlug || tenantSlug === 'your-tenant') {
      errors.push('Tenant slug is not configured');
    }
    
    setValidationErrors(errors);
  };
  
  const copyCode = async (code: string, templateName: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(templateName);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      console.error('Failed to copy code:', error);
    }
  };
  
  const downloadCode = (code: string, filename: string) => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const generateCustomCode = () => {
    const baseUrl = customDomain || 'https://your-domain.com';
    return currentTemplate.code.replace('https://your-domain.com', baseUrl);
  };
  
  const getValidationStatus = () => {
    if (validationErrors.length === 0) {
      return { status: 'valid', message: 'Configuration is valid' };
    } else if (validationErrors.length <= 2) {
      return { status: 'warning', message: 'Some issues found' };
    } else {
      return { status: 'error', message: 'Multiple issues found' };
    }
  };
  
  const validationStatus = getValidationStatus();
  
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Configuration Validation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5" />
            <span>Configuration Status</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Badge 
                variant={validationStatus.status === 'valid' ? 'default' : 
                       validationStatus.status === 'warning' ? 'secondary' : 'destructive'}
              >
                {validationStatus.status === 'valid' ? 'Valid' : 
                 validationStatus.status === 'warning' ? 'Warning' : 'Error'}
              </Badge>
              <span className="text-sm text-gray-600">{validationStatus.message}</span>
            </div>
          </div>
          
          {validationErrors.length > 0 && (
            <div className="mt-4 space-y-2">
              {validationErrors.map((error, index) => (
                <Alert key={index} className="border-yellow-200 bg-yellow-50">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800">
                    {error}
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Code Templates */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Code className="h-5 w-5" />
            <span>Embed Code Generator</span>
          </CardTitle>
          <CardDescription>
            Choose your framework and copy the embed code
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Template Selection */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {Object.entries(codeTemplates).map(([key, template]) => (
              <Button
                key={key}
                variant={selectedTemplate === key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedTemplate(key)}
                className="justify-start"
              >
                <Code className="h-4 w-4 mr-2" />
                {template.name}
              </Button>
            ))}
          </div>
          
          {/* Custom Domain */}
          <div className="space-y-2">
            <Label htmlFor="custom-domain">Custom Domain (Optional)</Label>
            <Input
              id="custom-domain"
              value={customDomain}
              onChange={(e) => setCustomDomain(e.target.value)}
              placeholder="https://your-domain.com"
            />
            <p className="text-sm text-gray-500">
              Leave empty to use the default domain
            </p>
          </div>
          
          {/* Generated Code */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Generated Code</Label>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyCode(generateCustomCode(), selectedTemplate)}
                  className={copiedCode === selectedTemplate ? 'bg-green-50 border-green-200' : ''}
                >
                  {copiedCode === selectedTemplate ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => downloadCode(generateCustomCode(), `webchat-${selectedTemplate}.${selectedTemplate === 'basic' ? 'html' : 'js'}`)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>
            
            <Textarea
              value={generateCustomCode()}
              readOnly
              rows={12}
              className="font-mono text-sm bg-gray-50"
            />
          </div>
          
          {/* Framework-specific Instructions */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>{currentTemplate.name} Instructions:</strong>
              <div className="mt-2 space-y-1">
                {selectedTemplate === 'basic' && (
                  <>
                    <p>• Paste this code before the closing &lt;/body&gt; tag</p>
                    <p>• Make sure to replace 'your-domain.com' with your actual domain</p>
                  </>
                )}
                {selectedTemplate === 'react' && (
                  <>
                    <p>• Import and use the WebChatWidget component in your app</p>
                    <p>• Add it to your main App component or layout</p>
                  </>
                )}
                {selectedTemplate === 'nextjs' && (
                  <>
                    <p>• Add the WebChatWidget component to your _app.js or layout</p>
                    <p>• Make sure to install the 'next/script' package</p>
                  </>
                )}
                {selectedTemplate === 'vue' && (
                  <>
                    <p>• Import and register the WebChatWidget component</p>
                    <p>• Add it to your main App.vue or layout component</p>
                  </>
                )}
              </div>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
      
      {/* Installation Checklist */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Installation Checklist</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <input type="checkbox" className="rounded border-gray-300" />
              <span className="text-sm">Copy the embed code for your framework</span>
            </div>
            <div className="flex items-center space-x-2">
              <input type="checkbox" className="rounded border-gray-300" />
              <span className="text-sm">Paste the code into your website</span>
            </div>
            <div className="flex items-center space-x-2">
              <input type="checkbox" className="rounded border-gray-300" />
              <span className="text-sm">Replace the domain URL with your actual domain</span>
            </div>
            <div className="flex items-center space-x-2">
              <input type="checkbox" className="rounded border-gray-300" />
              <span className="text-sm">Test the widget on your website</span>
            </div>
            <div className="flex items-center space-x-2">
              <input type="checkbox" className="rounded border-gray-300" />
              <span className="text-sm">Verify the widget appears with correct styling</span>
            </div>
            <div className="flex items-center space-x-2">
              <input type="checkbox" className="rounded border-gray-300" />
              <span className="text-sm">Test sending a message through the widget</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}




