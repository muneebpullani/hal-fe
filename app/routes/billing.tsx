import { ProtectedRoute } from '../components/ProtectedRoute';

export default function Billing() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">Billing - Coming Soon</h1>
      </div>
    </ProtectedRoute>
  );
} 