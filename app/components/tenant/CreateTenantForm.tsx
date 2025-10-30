import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ButtonSpinner } from '../../lib/utils/spinner';
import { useCreateTenant, useSlugAvailability, useRefreshTenantToken } from '../../hooks/api/useTenants';
import type { CreateTenantRequest } from '../../types/tenant';
import { CheckCircle, XCircle } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { tenantKeys } from '../../hooks/api/useTenants';
import { useTenantTokenRefresh } from '../../lib/auth/token-refresh';

// Validation schema
const createTenantSchema = z.object({
  name: z
    .string()
    .min(2, 'Company name must be at least 2 characters')
    .max(25, 'Company name must be less than 25 characters')
    .regex(/^.+$/, 'Company name cannot be empty or just whitespace'),
  slug: z
    .string()
    .min(3, 'URL slug must be at least 3 characters')
    .max(50, 'URL slug must be less than 50 characters')
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*$/,
      'URL slug can only contain lowercase letters, numbers, and hyphens. Cannot start or end with hyphens.'
    )
    .refine(
      (slug) => !['admin', 'api', 'www', 'mail', 'support', 'help', 'docs'].includes(slug),
      'This URL slug is reserved and cannot be used'
    ),
  description: z.string().max(100, 'Industry must be less than 100 characters').optional(),
  region: z.string().optional(),
});

type CreateTenantFormData = z.infer<typeof createTenantSchema>;

interface CreateTenantFormProps {
  onSuccess?: (tenantId: string) => void;
  onCancel?: () => void;
}

// Simple debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Function to generate slug from company name
function generateSlugFromName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
}

export function CreateTenantForm({ onSuccess, onCancel }: CreateTenantFormProps) {
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateTenantFormData>({
    resolver: zodResolver(createTenantSchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      region: 'us-west',
    },
  });

  const watchedName = watch('name');
  const watchedSlug = watch('slug');
  
  // Debounce slug checking to avoid too many API calls
  const debouncedSlug = useDebounce(watchedSlug, 500);

  const createTenantMutation = useCreateTenant();
  const { refreshTokenAfterTenantCreation } = useTenantTokenRefresh();
  const { 
    data: slugAvailability, 
    isLoading: isCheckingSlug,
    error: slugError 
  } = useSlugAvailability(debouncedSlug, debouncedSlug.length >= 3);

  // Auto-generate slug from company name on blur
  const handleNameBlur = () => {
    if (!isSlugManuallyEdited && watchedName) {
      const generatedSlug = generateSlugFromName(watchedName);
      if (generatedSlug) {
        setValue('slug', generatedSlug);
      }
    }
  };

  const onSubmit = async (data: CreateTenantFormData) => {
    try {
      console.log('🔄 Creating tenant with data:', data);
      
      // 1. Create tenant with user token
      const result = await createTenantMutation.mutateAsync(data);
      console.log('✅ Tenant created successfully:', result);
      
      // 2. Refresh token to include tenant context
      await refreshTokenAfterTenantCreation();
      
      // 3. Call success callback
      onSuccess?.(result.tenant_id);
      
    } catch (error) {
      console.error('❌ Failed to create tenant:', error);
    }
  };

  const getSlugStatus = () => {
    // Debug logging
    console.log('🔍 getSlugStatus debug:', {
      debouncedSlug,
      debouncedSlugLength: debouncedSlug?.length,
      isCheckingSlug,
      slugError,
      slugAvailability
    });
    
    // Only show status if we have a debounced slug value
    if (!debouncedSlug || debouncedSlug.length < 3) {
      return { status: 'idle', message: '' };
    }
    
    if (isCheckingSlug) {
      return { status: 'checking', message: 'Checking availability...' };
    }
    
    if (slugError) {
      return { status: 'error', message: 'Failed to check availability' };
    }
    
    if (slugAvailability) {
      console.log('🔍 slugAvailability data:', slugAvailability);
      if (slugAvailability.available) {
        return { status: 'available', message: 'Available' };
      } else {
        return { 
          status: 'taken', 
          message: 'Taken',
          suggestions: slugAvailability.suggestions 
        };
      }
    }
    
    return { status: 'idle', message: '' };
  };

  const slugStatus = getSlugStatus();

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Company Name *</Label>
        <Input
          id="name"
          {...register('name')}
          placeholder="e.g., Acme Corporation"
          className={errors.name ? 'border-red-500' : ''}
          onBlur={handleNameBlur}
        />
        {errors.name && (
          <p className="text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">Workspace URL *</Label>
        <div className="relative">
          <Input
            id="slug"
            {...register('slug')}
            placeholder="e.g., acme-corp (your-workspace-url)"
            className={errors.slug ? 'border-red-500' : ''}
            onChange={(e) => {
              setIsSlugManuallyEdited(true);
              register('slug').onChange(e);
            }}
          />
        </div>
        
        {errors.slug && (
          <p className="text-sm text-red-600">{errors.slug.message}</p>
        )}
        
        {slugStatus.status === 'available' && (
          <p className="text-sm text-green-600 flex items-center gap-1">
            <CheckCircle className="h-3 w-3" />
            Available
          </p>
        )}
        
        {slugStatus.status === 'taken' && (
          <div className="space-y-1">
            <p className="text-sm text-red-600 flex items-center gap-1">
              <XCircle className="h-3 w-3" />
              {slugStatus.message}
            </p>
            {slugStatus.suggestions && slugStatus.suggestions.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs text-gray-600">Suggestions:</p>
                <div className="flex flex-wrap gap-2">
                  {slugStatus.suggestions.slice(0, 3).map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded border"
                      onClick={() => {
                        setValue('slug', suggestion);
                        setIsSlugManuallyEdited(true);
                      }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="industry">Industry (Optional)</Label>
        <Input
          id="industry"
          {...register('description')}
          placeholder="e.g., Technology, Healthcare, Finance"
          className={errors.description ? 'border-red-500' : ''}
        />
        {errors.description && (
          <p className="text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="region">Region (Optional)</Label>
        <Select value={watch('region')} onValueChange={(value) => setValue('region', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select a region" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="us-west">US West</SelectItem>
            <SelectItem value="us-east">US East</SelectItem>
            <SelectItem value="eu-west">EU West</SelectItem>
            <SelectItem value="asia-pacific">Asia Pacific</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-3 pt-4">
        <Button
          type="submit"
          disabled={isSubmitting || createTenantMutation.isPending || slugStatus.status === 'taken'}
          className="flex-1"
        >
          {isSubmitting || createTenantMutation.isPending ? (
            <>
              <ButtonSpinner />
              Creating Company...
            </>
          ) : (
            'Create Company'
          )}
        </Button>
        
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting || createTenantMutation.isPending}
          >
            Cancel
          </Button>
        )}
      </div>

      {createTenantMutation.error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">
            {createTenantMutation.error.message || 'Failed to create company. Please try again.'}
          </p>
        </div>
      )}
    </form>
  );
}
