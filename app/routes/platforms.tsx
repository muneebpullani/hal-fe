import { ProtectedRoute } from '../components/ProtectedRoute';

export default function Platforms() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">Platforms - Coming Soon</h1>
      </div>
    </ProtectedRoute>
  );
} 