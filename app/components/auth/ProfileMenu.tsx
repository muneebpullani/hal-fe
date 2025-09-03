import { useState, useRef, useEffect } from 'react';
import { RoleBadge } from './RoleBadge';
import type { UserRole } from '../../types/roles';

interface ProfileMenuProps {
  user: { name?: string; email?: string; role: string; tenantRole?: string } | null;
  logout: () => void;
}

export function ProfileMenu({ user, logout }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  // Avatar initials logic
  let initials = 'U';
  if (user?.name) {
    const parts = user.name.trim().split(' ');
    if (parts.length >= 2) {
      initials = (parts[0][0] + parts[1][0]).toUpperCase();
    } else {
      initials = user.name.substring(0, 2).toUpperCase();
    }
  } else if (user?.email) {
    initials = user.email.substring(0, 2).toUpperCase();
  }
  const displayName = user?.name || 'User';
  const displayEmail = user?.email || '';
  const role = user?.tenantRole || user?.role;
  const validRoles: UserRole[] = ['super_admin', 'admin', 'manager', 'agent', 'viewer'];

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-center w-9 h-9 rounded-full bg-amber-200 text-amber-900 font-bold text-lg focus:outline-none border border-amber-300 shadow-sm"
        title={displayName}
      >
        {initials}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-md shadow-lg z-50 p-4 flex flex-col items-start">
          {/* Email at the top */}
          {displayEmail && (
            <div className="text-xs text-gray-500 mb-3 break-all w-full">{displayEmail}</div>
          )}
          {/* Name/role and avatar row */}
          <div className="flex flex-row items-center w-full mb-2">
            <div className="flex items-center mr-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-amber-200 text-amber-900 font-bold text-lg border border-amber-300 shadow-sm">
                {initials}
              </div>
            </div>
            <div className="flex flex-col items-start flex-1">
              <span className="text-gray-900 text-base mb-1">{displayName}</span>
              {role && validRoles.includes(role as UserRole) && (
                <RoleBadge role={role as UserRole} size="sm" />
              )}
            </div>
          </div>
          <button
            onClick={logout}
            className="mt-2 w-full text-left px-4 py-2 text-sm hover:bg-gray-100 rounded-md"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  );
} 