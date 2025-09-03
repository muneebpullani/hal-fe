import { getRoleDisplayName } from '../../types/roles';
import type { UserRole } from '../../types/roles';

interface RoleBadgeProps {
  role: UserRole;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'solid';
}

const roleColors: Record<UserRole, { bg: string; text: string; border: string }> = {
  super_admin: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-200',
  },
  admin: {
    bg: 'bg-purple-100',
    text: 'text-purple-800',
    border: 'border-purple-200',
  },
  manager: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-200',
  },
  agent: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-200',
  },
  viewer: {
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    border: 'border-gray-200',
  },
};

const sizeClasses = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-2 text-base',
};

export function RoleBadge({ role, size = 'md', variant = 'default' }: RoleBadgeProps) {
  const colors = roleColors[role];
  const sizeClass = sizeClasses[size];

  const baseClasses = `inline-flex items-center font-medium rounded-full ${sizeClass}`;

  const variantClasses = {
    default: `${colors.bg} ${colors.text}`,
    outline: `bg-transparent ${colors.text} border ${colors.border}`,
    solid: `bg-gray-900 text-white`,
  };

  return (
    <span className={`${baseClasses} ${variantClasses[variant]}`}>
      {getRoleDisplayName(role)}
    </span>
  );
} 