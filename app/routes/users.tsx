import { ProtectedRoute } from '../components/ProtectedRoute';

export default function Users() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">Users - Coming Soon</h1>
      </div>
    </ProtectedRoute>
  );
} 