import { useState } from 'react';
import { Button } from '../ui/button';
import { CreateTenantForm } from './CreateTenantForm';
import { CheckCircle, Building2, X, Sparkles } from 'lucide-react';

interface CreateTenantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (tenantId: string) => void;
}

export function CreateTenantModal({ isOpen, onClose, onSuccess }: CreateTenantModalProps) {
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdTenantId, setCreatedTenantId] = useState<string | null>(null);

  const handleSuccess = (tenantId: string) => {
    setCreatedTenantId(tenantId);
    setIsSuccess(true);
  };

  const handleClose = () => {
    setIsSuccess(false);
    setCreatedTenantId(null);
    onClose();
  };

  const handleGoToDashboard = () => {
    onSuccess?.(createdTenantId!);
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-card rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border">
        {/* Header */}
        <div className="relative p-8 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-primary-foreground" />
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                  <Sparkles className="w-3 h-3 text-primary-foreground" />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  {isSuccess ? '🎉 Company Created!' : 'Create Your Company'}
                </h2>
                <p className="text-muted-foreground">
                  {isSuccess ? 'Your workspace is ready to go' : 'Set up your workspace in minutes'}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {isSuccess ? (
            <div className="text-center space-y-6">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-10 h-10 text-primary" />
              </div>
              
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-foreground">
                  Welcome to your new workspace!
                </h3>
                <p className="text-muted-foreground">
                  Your company workspace is ready and you're now the owner with full permissions.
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
          ) : (
            <div className="space-y-6">
              <div className="text-center space-y-3">
                <p className="text-muted-foreground">
                  Let's set up your company workspace. You can always change these settings later.
                </p>
              </div>
              
              <CreateTenantForm
                onSuccess={handleSuccess}
                onCancel={handleClose}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}