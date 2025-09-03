import { useState } from 'react';
import { useTenant } from '../../contexts/tenant';
import { Button } from '../ui/button';
import { Building2, ChevronDown, Plus, Users } from 'lucide-react';

interface TenantSwitcherProps {
  onCreateTenant?: () => void;
}

export function TenantSwitcher({ onCreateTenant }: TenantSwitcherProps) {
  const { currentTenant, availableTenants, setCurrentTenant } = useTenant();
  const [isOpen, setIsOpen] = useState(false);

  const handleTenantSelect = (tenant: any) => {
    setCurrentTenant(tenant);
    setIsOpen(false);
  };

  if (!currentTenant) {
    return (
      <Button
        onClick={onCreateTenant}
        variant="outline"
        className="flex items-center gap-2"
      >
        <Plus className="w-4 h-4" />
        Create Company
      </Button>
    );
  }

  return (
    <div className="relative">
      <Button
        variant="ghost"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 h-auto"
      >
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <Building2 className="w-4 h-4 text-blue-600" />
        </div>
        <div className="text-left">
          <div className="font-medium text-sm">{currentTenant.name}</div>
          <div className="text-xs text-gray-500">{currentTenant.slug}</div>
        </div>
        <ChevronDown className="w-4 h-4 text-gray-400" />
      </Button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-2">
            <div className="px-3 py-2 text-xs font-medium text-gray-500 uppercase tracking-wide">
              Your Workspaces
            </div>
            
            {availableTenants.map((tenant) => (
              <button
                key={tenant.tenant_id}
                onClick={() => handleTenantSelect(tenant)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left hover:bg-gray-50 ${
                  tenant.tenant_id === currentTenant.tenant_id ? 'bg-blue-50' : ''
                }`}
              >
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Building2 className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{tenant.name}</div>
                  <div className="text-xs text-gray-500 truncate">{tenant.slug}</div>
                </div>
                {tenant.tenant_id === currentTenant.tenant_id && (
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                )}
              </button>
            ))}

            <div className="border-t border-gray-200 mt-2 pt-2">
              <button
                onClick={() => {
                  onCreateTenant?.();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-left hover:bg-gray-50 text-blue-600"
              >
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Plus className="w-4 h-4 text-blue-600" />
                </div>
                <div className="font-medium text-sm">Create New Workspace</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overlay to close dropdown */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
