import { Outlet } from "react-router";
import { AuthProvider } from "../contexts/AuthContext";
import { QueryProvider } from "../contexts/app/QueryProvider";
import { ErrorBoundary } from "./ErrorBoundary";
import { Toaster } from "./ui/sonner";

export default function AppLayout() {
  return (
    <QueryProvider>
      <AuthProvider>
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
        <Toaster />
      </AuthProvider>
    </QueryProvider>
  );
}
