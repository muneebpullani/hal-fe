import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Logo } from './Logo';
import { TenantSwitcher, CreateTenantModal } from './tenant';
import { Button } from './ui/button';

export function Navigation() {
  const { isAuthenticated, user, logout } = useAuth();
  const [showCreateTenant, setShowCreateTenant] = useState(false);

  const handleTenantCreated = (tenantId: string) => {
    console.log('Tenant created:', tenantId);
    setShowCreateTenant(false);
    // The tenant context will automatically update
  };

  return (
    <>
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-4">
              <Logo size="md" className="mr-2" />
              
              {isAuthenticated && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">|</span>
                  <TenantSwitcher onCreateTenant={() => setShowCreateTenant(true)} />
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <>
                  <span className="text-sm text-gray-700">
                    Welcome, {user?.name || user?.email}!
                  </span>
                  <a
                    href="/dashboard"
                    className="text-blue-600 hover:text-blue-500 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Dashboard
                  </a>
                  <Button
                    onClick={logout}
                    variant="outline"
                    size="sm"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <span className="text-sm text-gray-500">
                  Please log in to continue
                </span>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Create Tenant Modal */}
      <CreateTenantModal
        isOpen={showCreateTenant}
        onClose={() => setShowCreateTenant(false)}
        onSuccess={handleTenantCreated}
      />
    </>
  );
} 