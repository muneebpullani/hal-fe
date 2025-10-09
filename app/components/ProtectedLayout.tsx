import { RoleBasedNavigation } from './auth/RoleBasedNavigation';
import { SidebarInset, SidebarProvider, SidebarTrigger } from './ui/sidebar/index';
import { Outlet } from 'react-router';

export default function ProtectedLayout() {
  return (
    <SidebarProvider defaultOpen={true}>
      <RoleBasedNavigation />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
          </div>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0 min-w-0 overflow-hidden">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
} 