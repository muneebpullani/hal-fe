import { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Building, CheckCircle, XCircle } from 'lucide-react';
import { useSlugAvailability, useCreateTenant, useRefreshTenantToken } from '../../../hooks/api/useTenants';
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { tenantKeys } from '../../../hooks/api/useTenants';
import { useTenantTokenRefresh } from '../../../lib/auth/token-refresh';

// Country list - you can replace this with a proper country-list library
const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'IT', name: 'Italy' },
  { code: 'ES', name: 'Spain' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'BE', name: 'Belgium' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'AT', name: 'Austria' },
  { code: 'SE', name: 'Sweden' },
  { code: 'NO', name: 'Norway' },
  { code: 'DK', name: 'Denmark' },
  { code: 'FI', name: 'Finland' },
  { code: 'AU', name: 'Australia' },
  { code: 'NZ', name: 'New Zealand' },
  { code: 'JP', name: 'Japan' },
  { code: 'KR', name: 'South Korea' },
  { code: 'SG', name: 'Singapore' },
  { code: 'HK', name: 'Hong Kong' },
  { code: 'IN', name: 'India' },
  { code: 'BR', name: 'Brazil' },
  { code: 'MX', name: 'Mexico' },
  { code: 'AR', name: 'Argentina' },
  { code: 'CL', name: 'Chile' },
  { code: 'CO', name: 'Colombia' },
  { code: 'ZA', name: 'South Africa' },
  { code: 'EG', name: 'Egypt' },
  { code: 'NG', name: 'Nigeria' },
  { code: 'KE', name: 'Kenya' },
  { code: 'MA', name: 'Morocco' },
  { code: 'CN', name: 'China' },
  { code: 'TH', name: 'Thailand' },
  { code: 'MY', name: 'Malaysia' },
  { code: 'ID', name: 'Indonesia' },
  { code: 'PH', name: 'Philippines' },
  { code: 'VN', name: 'Vietnam' },
  { code: 'RU', name: 'Russia' },
  { code: 'TR', name: 'Turkey' },
  { code: 'SA', name: 'Saudi Arabia' },
  { code: 'AE', name: 'United Arab Emirates' },
  { code: 'IL', name: 'Israel' },
  { code: 'PL', name: 'Poland' },
  { code: 'CZ', name: 'Czech Republic' },
  { code: 'HU', name: 'Hungary' },
  { code: 'RO', name: 'Romania' },
  { code: 'BG', name: 'Bulgaria' },
  { code: 'HR', name: 'Croatia' },
  { code: 'SI', name: 'Slovenia' },
  { code: 'SK', name: 'Slovakia' },
  { code: 'LT', name: 'Lithuania' },
  { code: 'LV', name: 'Latvia' },
  { code: 'EE', name: 'Estonia' },
  { code: 'IE', name: 'Ireland' },
  { code: 'PT', name: 'Portugal' },
  { code: 'GR', name: 'Greece' },
  { code: 'CY', name: 'Cyprus' },
  { code: 'MT', name: 'Malta' },
  { code: 'LU', name: 'Luxembourg' },
  { code: 'IS', name: 'Iceland' },
  { code: 'LI', name: 'Liechtenstein' },
  { code: 'MC', name: 'Monaco' },
  { code: 'AD', name: 'Andorra' },
  { code: 'SM', name: 'San Marino' },
  { code: 'VA', name: 'Vatican City' },
].sort((a, b) => a.name.localeCompare(b.name));

interface CompanySetupStepProps {
  onSuccess?: (tenantId: string) => void;
}

interface CompanySetupData {
  name: string;
  slug: string;
  description?: string;
  country?: string;
}

export function CompanySetupStep({ onSuccess }: CompanySetupStepProps) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<CompanySetupData>({
    name: '',
    slug: '',
    description: '',
    country: 'IN',
  });
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);

  // Check slug availability
  const { 
    data: slugAvailability, 
    isLoading: isCheckingSlug 
  } = useSlugAvailability(formData.slug, formData.slug.length >= 3);

  // Create tenant mutation
  const createTenantMutation = useCreateTenant();
  const { refreshTokenAfterTenantCreation } = useTenantTokenRefresh();

  // Generate slug from company name
  const generateSlugFromName = (name: string): string => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
  };

  // Auto-generate slug when name changes
  const handleNameChange = (name: string) => {
    setFormData(prev => ({ ...prev, name }));
    
    if (!isSlugManuallyEdited && name) {
      const generatedSlug = generateSlugFromName(name);
      if (generatedSlug) {
        setFormData(prev => ({ ...prev, slug: generatedSlug }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.slug && formData.country) {
      try {
        console.log('🔄 Creating tenant with data:', formData);
        
        // 1. Create tenant with user token
        const result = await createTenantMutation.mutateAsync({
          name: formData.name,
          slug: formData.slug,
          description: formData.description,
          country: formData.country, // Use country instead of region
          tier: 'basic', // Default tier
        });
        console.log('✅ Tenant created successfully:', result);
        
        // 2. Refresh token to include tenant context
        await refreshTokenAfterTenantCreation();
        
        // 3. Wait a moment for the backend to process the tenant creation
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // 4. Call success callback with tenant ID
        onSuccess?.(result.tenant_id);
        
        // 5. Navigate to dashboard (onboarding paused)
        console.log('🔄 Onboarding paused after tenant creation, redirecting to dashboard');
        navigate('/dashboard', { replace: true });
      } catch (error) {
        console.error('❌ Failed to create tenant:', error);
        // You could add a toast notification here
      }
    }
  };

  const getSlugStatus = () => {
    if (!formData.slug || formData.slug.length < 3) return null;
    if (isCheckingSlug) return 'checking';
    if (slugAvailability?.available) return 'available';
    return 'taken';
  };

  const slugStatus = getSlugStatus();

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
          <Building className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl">Create Your Workspace</CardTitle>
        <CardDescription>
          Set up your company profile. This will appear in your chatbots and help personalize the experience.
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">
              Company Name *
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your company name"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug">
              Workspace Handle *
            </Label>
            <div className="space-y-2">
              <Input
                id="slug"
                type="text"
                placeholder="your-workspace-handle"
                value={formData.slug}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, slug: e.target.value }));
                  setIsSlugManuallyEdited(true);
                }}
                required
              />
              {slugStatus === 'checking' && (
                <p className="text-sm text-muted-foreground">Checking availability...</p>
              )}
              {slugStatus === 'available' && (
                <div className="flex items-center text-sm text-green-600">
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Available
                </div>
              )}
              {slugStatus === 'taken' && (
                <div className="flex items-center text-sm text-red-600">
                  <XCircle className="h-4 w-4 mr-1" />
                  This handle is already taken
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              This will be your workspace URL: hal-assistant.com/{formData.slug || 'your-handle'}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">
              Description (Optional)
            </Label>
            <Input
              id="description"
              type="text"
              placeholder="Brief description of your company"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="country">
              Country *
            </Label>
            <Select value={formData.country} onValueChange={(value) => setFormData(prev => ({ ...prev, country: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select your country" />
              </SelectTrigger>
              <SelectContent className="max-h-60">
                {COUNTRIES.map((country) => (
                  <SelectItem key={country.code} value={country.code}>
                    {country.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end pt-6">
            <Button 
              type="submit"
              disabled={!formData.name || !formData.slug || !formData.country || slugStatus === 'taken' || slugStatus === 'checking' || createTenantMutation.isPending}
              loading={createTenantMutation.isPending}
            >
              {createTenantMutation.isPending ? 'Creating Workspace...' : 'Create Workspace'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
