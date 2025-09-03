import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/tenant';

export function DebugInfo() {
  const auth = useAuth();
  const tenant = useTenant();

  if (!import.meta.env.DEV) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-black bg-opacity-80 text-white p-4 rounded-lg text-xs max-w-sm z-50">
      <h3 className="font-bold mb-2">Debug Info</h3>
      
      <div className="space-y-1">
        <div>
          <strong>Auth:</strong> {auth.isAuthenticated ? '✅' : '❌'} 
          {auth.isLoading && ' (loading)'}
        </div>
        
        <div>
          <strong>User:</strong> {auth.user?.email || 'none'}
        </div>
        
        <div>
          <strong>Tenant:</strong> {tenant.currentTenant?.name || 'none'}
        </div>
        
        <div>
          <strong>Tenant Loading:</strong> {tenant.isLoading ? '⏳' : '✅'}
        </div>
        
        <div>
          <strong>URL:</strong> {window.location.pathname}
        </div>
        
        <div>
          <strong>Token:</strong> {localStorage.getItem('auth_token') ? '✅' : '❌'}
        </div>
      </div>
    </div>
  );
}
