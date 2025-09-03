import { Outlet } from "react-router";
import { AuthProvider } from "../contexts/AuthContext";
import { QueryProvider } from "../contexts/app/QueryProvider";

export default function AppLayout() {
  return (
    <QueryProvider>
      <AuthProvider>
        <Outlet />
      </AuthProvider>
    </QueryProvider>
  );
}
