import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useUserState } from '../../hooks/api/useTenants';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSpinner } from '../LoadingSpinner';
import { CreateTenantForm } from './CreateTenantForm';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Building2, ArrowRight, Sparkles, Users, Zap, CheckCircle } from 'lucide-react';
import { useCreateTenant, useRefreshTenantToken } from '../../hooks/api/useTenants';
import { useQueryClient } from '@tanstack/react-query';
import { tenantKeys } from '../../hooks/api/useTenants';
import { useTenantTokenRefresh } from '../../lib/auth/token-refresh';

interface OnboardingFlowProps {
  onComplete?: () => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { data: userState, isLoading, error } = useUserState(isAuthenticated);
  const [showForm, setShowForm] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const createTenantMutation = useCreateTenant();
  const { refreshTokenAfterTenantCreation } = useTenantTokenRefresh();

  useEffect(() => {
    if (userState) {
      console.log('🔄 OnboardingFlow: User state received:', userState.status);
      switch (userState.status) {
        case 'needs_tenant':
          // User needs to create company/tenant
          console.log('🔄 OnboardingFlow: User needs to create company/tenant');
          // Show the modern company creation flow
          break;
        default:
          // For other states (has_tenants, has_invitations), the UserStateRouter will handle redirects
          console.log('🔄 OnboardingFlow: Other state detected, UserStateRouter will handle redirect');
          break;
      }
    }
  }, [userState, navigate]);

  const handleFormSubmit = async (tenantId: string) => {
    console.log('🔄 Tenant created successfully:', tenantId);
    
    // Refresh token to include tenant context
    await refreshTokenAfterTenantCreation();
    
    setIsSuccess(true);
    onComplete?.();
  };

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <LoadingSpinner size="lg" />
          <p className="text-muted-foreground">Setting up your workspace...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
            <Building2 className="w-8 h-8 text-destructive" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-foreground">Setup Error</h2>
            <p className="text-muted-foreground">
              We couldn't load your workspace information. Please try refreshing the page.
            </p>
          </div>
          <Button onClick={() => window.location.reload()}>
            Refresh Page
          </Button>
        </div>
      </div>
    );
  }

  // Show success state
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background">
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
            <Card className="w-full max-w-2xl">
              <CardContent className="p-8">
                <div className="text-center space-y-6">
                  <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle className="w-10 h-10 text-primary" />
                  </div>
                  
                  <div className="space-y-3">
                    <h1 className="text-3xl font-bold text-foreground">
                      🎉 Company Created Successfully!
                    </h1>
                    <p className="text-muted-foreground">
                      Your workspace is ready and you're now the owner with full permissions.
                    </p>
                  </div>

                  <div className="bg-muted/50 rounded-xl p-6 space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle className="w-5 h-5 text-primary" />
                      <span className="text-foreground font-medium">Company created successfully</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle className="w-5 h-5 text-primary" />
                      <span className="text-foreground font-medium">You're now the owner</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <CheckCircle className="w-5 h-5 text-primary" />
                      <span className="text-foreground font-medium">Ready to start chatting</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Button onClick={handleGoToDashboard} className="w-full" size="lg">
                      Go to Dashboard
                    </Button>
                    <p className="text-sm text-muted-foreground">
                      Next: Connect your chat platforms (WhatsApp, Instagram, etc.)
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  // Show welcome screen or form for users who need to create a company/tenant
  if (userState?.status === 'needs_tenant' || userState?.status === 'has_tenants_needs_onboarding') {
    return (
      <div className="min-h-screen bg-background">
        <main className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-8 min-h-[calc(100vh-8rem)]">
            
            {/* Left Sidebar - Progress/Info */}
            <div className="lg:w-1/3">
              <Card className="h-fit">
                <CardHeader>
                  <CardTitle className="text-lg">Get started with your workspace</CardTitle>
                  <CardDescription>
                    Create your company workspace and start managing conversations across all your platforms.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Progress Steps */}
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        showForm ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                      }`}>
                        <span className="text-sm font-semibold">1</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">Create Company</h4>
                        <p className="text-sm text-muted-foreground">
                          Set up your company name, slug, and basic information
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-semibold text-muted-foreground">2</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">Connect Platforms</h4>
                        <p className="text-sm text-muted-foreground">
                          Link your social media and messaging accounts
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-semibold text-muted-foreground">3</span>
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">Invite Team</h4>
                        <p className="text-sm text-muted-foreground">
                          Add team members and set up roles
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Value Props */}
                  <div className="space-y-4 pt-4 border-t">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Zap className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground text-sm">Smart Automation</h4>
                        <p className="text-xs text-muted-foreground">AI-powered responses</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Users className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground text-sm">Team Collaboration</h4>
                        <p className="text-xs text-muted-foreground">Role-based permissions</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground text-sm">Multi-Platform</h4>
                        <p className="text-xs text-muted-foreground">Unified workspace</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Content - Form */}
            <div className="lg:w-2/3">
              <Card className="h-fit">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">Create Your Company</CardTitle>
                      <CardDescription>
                        Set up your workspace in minutes. You can always change these settings later.
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CreateTenantForm
                    onSuccess={handleFormSubmit}
                    onCancel={() => navigate('/dashboard')}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return null;
}