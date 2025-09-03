import { RoleBasedNavigation } from './auth/RoleBasedNavigation';
import { Outlet } from 'react-router';

export default function ProtectedLayout() {
  return (
    <>
      <RoleBasedNavigation />
      <Outlet />
    </>
  );
} 