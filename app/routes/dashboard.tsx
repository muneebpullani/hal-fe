import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/tenant';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { RequirePermission, RequireAnyPermission } from '../components/auth/RequirePermission';
import { UserStateRouter } from '../components/routing';
import { getRoleDisplayName, getRoleDescription } from '../types/roles';

export function meta() {
  return [
    { title: "Dashboard - React Router App" },
    { name: "description", content: "Your dashboard" },
  ];
}

function DashboardContent() {
  const { user } = useAuth();
  const { currentTenant, isLoading: tenantLoading } = useTenant();

  const getEffectiveRole = () => {
    if (!user) return null;
    return user.tenantRole || user.role;
  };

  const effectiveRole = getEffectiveRole();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-secondary">
        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Welcome to your Dashboard!
                </h2>
                <p className="text-gray-600 mb-6">
                  You are successfully logged in as {user?.email}
                </p>
                
                {tenantLoading ? (
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : currentTenant ? (
                  <div className="bg-white rounded-lg shadow p-6 max-w-md mx-auto mb-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Current Tenant
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Name:</span> {currentTenant.name}
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Slug:</span> {currentTenant.slug}
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Plan:</span> {currentTenant.subscription?.plan || 'free'}
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Status:</span> 
                        <span className={`ml-1 px-2 py-1 rounded-full text-xs ${
                          currentTenant.subscription?.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {currentTenant.subscription?.status || 'inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-red-600">
                    No tenant selected. Please contact your administrator.
                  </div>
                )}

                {/* Role Information */}
                {effectiveRole && (
                  <div className="bg-white rounded-lg shadow p-6 max-w-md mx-auto mb-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Your Role
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Role:</span>
                        <span className="ml-2 bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                          {getRoleDisplayName(effectiveRole)}
                        </span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Description:</span>
                        <p className="text-gray-600 mt-1">{getRoleDescription(effectiveRole)}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Platform Health Indicators - moved from chat sidebar */}
                <div className="bg-white rounded-lg shadow p-6 max-w-md mx-auto mb-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Health</h3>
                  <div className="flex items-center space-x-2 text-xs">
                    <span className="text-gray-500">Platforms:</span>
                    {(['whatsapp', 'instagram', 'facebook', 'telegram', 'web', 'email']).map((platform: string) => {
                      const getPlatformIcon = (platform: string) => {
                        switch (platform) {
                          case 'whatsapp': return '💬';
                          case 'instagram': return '📷';
                          case 'facebook': return '📘';
                          case 'telegram': return '📱';
                          case 'web': return '🌐';
                          case 'email': return '📧';
                          default: return '💬';
                        }
                      };
                      const getPlatformHealth = (platform: string) => {
                        // Mock platform health - in real app this would come from API
                        return Math.random() > 0.2 ? 'good' : 'warning';
                      };
                      const health = getPlatformHealth(platform);
                      return (
                        <div key={platform} className="flex items-center space-x-1">
                          <span>{getPlatformIcon(platform)}</span>
                          <div className={`w-2 h-2 rounded-full ${
                            health === 'good' ? 'bg-green-500' : 'bg-yellow-500'
                          }`} />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Role-Based Content Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                  {/* Chat Management - Available to agents and above */}
                  <RequireAnyPermission permissions={['chats:read', 'chats:write']}>
                    <div className="bg-white rounded-lg shadow p-6">
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Chat Management</h4>
                      <p className="text-gray-600 text-sm mb-4">
                        Manage customer conversations across all platforms.
                      </p>
                      <a
                        href="/chats"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                      >
                        View Chats
                      </a>
                    </div>
                  </RequireAnyPermission>

                  {/* Platform Management - Available to managers and above */}
                  <RequireAnyPermission permissions={['platforms:read', 'platforms:write']}>
                    <div className="bg-white rounded-lg shadow p-6">
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Platform Integration</h4>
                      <p className="text-gray-600 text-sm mb-4">
                        Connect and manage WhatsApp, Instagram, and other platforms.
                      </p>
                      <a
                        href="/platforms"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                      >
                        Manage Platforms
                      </a>
                    </div>
                  </RequireAnyPermission>

                  {/* AI Agents - Available to managers and above */}
                  <RequireAnyPermission permissions={['ai:read', 'ai:write']}>
                    <div className="bg-white rounded-lg shadow p-6">
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">AI Agents</h4>
                      <p className="text-gray-600 text-sm mb-4">
                        Create and manage AI agents for automated responses.
                      </p>
                      <a
                        href="/ai"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
                      >
                        Manage AI Agents
                      </a>
                    </div>
                  </RequireAnyPermission>

                  {/* Analytics - Available to all authenticated users */}
                  <RequirePermission permission="analytics:read">
                    <div className="bg-white rounded-lg shadow p-6">
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Analytics</h4>
                      <p className="text-gray-600 text-sm mb-4">
                        View performance metrics and insights.
                      </p>
                      <a
                        href="/analytics"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                      >
                        View Analytics
                      </a>
                    </div>
                  </RequirePermission>

                  {/* User Management - Available to admins and above */}
                  <RequireAnyPermission permissions={['users:read', 'users:write']}>
                    <div className="bg-white rounded-lg shadow p-6">
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">User Management</h4>
                      <p className="text-gray-600 text-sm mb-4">
                        Manage team members and their permissions.
                      </p>
                      <a
                        href="/users"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-yellow-600 hover:bg-yellow-700"
                      >
                        Manage Users
                      </a>
                    </div>
                  </RequireAnyPermission>

                  {/* Settings - Available to admins and above */}
                  <RequireAnyPermission permissions={['settings:read', 'settings:write']}>
                    <div className="bg-white rounded-lg shadow p-6">
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Settings</h4>
                      <p className="text-gray-600 text-sm mb-4">
                        Configure tenant settings and preferences.
                      </p>
                      <a
                        href="/settings"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-gray-600 hover:bg-gray-700"
                      >
                        Configure Settings
                      </a>
                    </div>
                  </RequireAnyPermission>
                </div>
                
                <div className="mt-8 text-sm text-gray-500">
                  <p>This dashboard demonstrates the new scalable architecture with:</p>
                  <ul className="mt-2 space-y-1">
                    <li>• Multi-tenant support</li>
                    <li>• Role-based access control (RBAC)</li>
                    <li>• React Query for data management</li>
                    <li>• Type-safe API client</li>
                    <li>• Modular component structure</li>
                    <li>• Centralized types and endpoints</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}

export default function Dashboard() {
  return (
    <UserStateRouter allowedStates={['has_tenants']}>
      <DashboardContent />
    </UserStateRouter>
  );
} 