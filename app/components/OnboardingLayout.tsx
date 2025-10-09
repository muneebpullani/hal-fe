import { Outlet } from 'react-router';
import { Logo } from './Logo';
import { Button } from './ui/button';
import { useAuth } from '../contexts/AuthContext';

export default function OnboardingLayout() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Clean Header */}
      <header className="border-b">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center space-x-3">
            <Logo className="h-8 w-8" />
          </div>
          <div className="flex items-center">
            <Button
              onClick={logout}
              variant="outline"
              size="sm"
              className="text-destructive border-destructive/20 hover:bg-destructive/10"
            >
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
