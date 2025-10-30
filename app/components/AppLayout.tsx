import { Outlet } from "react-router";
import { QueryProvider } from "../contexts/app/QueryProvider";
import { TenantProvider } from "../contexts/tenant/TenantProvider";
import { ErrorBoundary } from "./ErrorBoundary";
import { Toaster } from "./ui/sonner";

export default function AppLayout() {
  return (
    <QueryProvider>
      <TenantProvider>
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
        <Toaster />
      </TenantProvider>
    </QueryProvider>
  );
}
