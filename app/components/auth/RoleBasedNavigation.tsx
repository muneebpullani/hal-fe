import { useAuth } from '../../contexts/AuthContext';
import { useTenant } from '../../contexts/tenant/TenantProvider';
import { RequirePermission, RequireAnyPermission } from './RequirePermission';
import { getRoleDisplayName } from '../../types/roles';
import { Logo } from '../Logo';
import { Link, NavLink } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { RoleBadge } from './RoleBadge';
import { ProfileMenu } from './ProfileMenu';

export function RoleBasedNavigation() {
  const { isAuthenticated, user, logout } = useAuth();
  const { currentTenant, availableTenants, switchTenant } = useTenant();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    if (userMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [userMenuOpen]);

  const getEffectiveRole = () => {
    if (!user) return null;
    return user.tenantRole || user.role;
  };
  const effectiveRole = getEffectiveRole();

  const handleTenantSwitch = (tenantId: string) => {
    if (tenantId !== currentTenant?.id) {
      switchTenant(tenantId);
    }
  };

  return (
    <nav className="bg-secondary border-1 border-outline/60">
      <div className="max-w-9xl mx-auto px-4 sm:px-4 lg:px-4">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-4">
            <Logo size="md" className="mr-2" />
            
            {isAuthenticated && currentTenant && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">|</span>
                <select
                  value={currentTenant.id}
                  onChange={(e) => handleTenantSwitch(e.target.value)}
                  className="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {availableTenants.map((tenant) => (
                    <option key={tenant.id} value={tenant.id}>
                      {tenant.slug}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center space-x-2">
                  {/* <span className="text-sm text-gray-700">
                    Welcome, {user?.name || user?.email}!
                  </span> */}
                  {/* {effectiveRole && (
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                      {getRoleDisplayName(effectiveRole)}
                    </span>
                  )} */}
                </div>

                {/* Dashboard - Available to all authenticated users */}
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'nav-link-active' : ''}`
                  }
                >
                  Dashboard
                </NavLink>

                {/* Chat Management - Available to agents and above */}
                <RequireAnyPermission permissions={['chats:read', 'chats:write']}>
                  <NavLink
                    to="/chats"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'nav-link-active' : ''}`
                    }
                  >
                    Chats
                  </NavLink>
                </RequireAnyPermission>

                {/* Platform Management - Available to managers and above */}
                <RequireAnyPermission permissions={['platforms:read', 'platforms:write']}>
                  <NavLink
                    to="/platforms"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'nav-link-active' : ''}`
                    }
                  >
                    Platforms
                  </NavLink>
                </RequireAnyPermission>

                {/* AI Agents - Available to managers and above */}
                <RequireAnyPermission permissions={['ai:read', 'ai:write']}>
                  <NavLink
                    to="/ai"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'nav-link-active' : ''}`
                    }
                  >
                    AI Agents
                  </NavLink>
                </RequireAnyPermission>

                {/* Analytics - Available to all authenticated users */}
                <RequirePermission permission="analytics:read">
                  <NavLink
                    to="/analytics"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'nav-link-active' : ''}`
                    }
                  >
                    Analytics
                  </NavLink>
                </RequirePermission>

                {/* User Management - Available to admins and above */}
                <RequireAnyPermission permissions={['users:read', 'users:write']}>
                  <NavLink
                    to="/users"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'nav-link-active' : ''}`
                    }
                  >
                    Users
                  </NavLink>
                </RequireAnyPermission>

                {/* Settings - Available to admins and above */}
                <RequireAnyPermission permissions={['settings:read', 'settings:write']}>
                  <NavLink
                    to="/settings"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'nav-link-active' : ''}`
                    }
                  >
                    Settings
                  </NavLink>
                </RequireAnyPermission>

                {/* Billing - Available to admins and above */}
                <RequirePermission permission="billing:read">
                  <NavLink
                    to="/billing"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'nav-link-active' : ''}`
                    }
                  >
                    Billing
                  </NavLink>
                </RequirePermission>

                {/* User avatar menu button */}
                <ProfileMenu user={user} logout={logout} />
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
  );
} 