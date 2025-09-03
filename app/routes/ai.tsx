import { ProtectedRoute } from '../components/ProtectedRoute';

export default function AI() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">AI Agents - Coming Soon</h1>
      </div>
    </ProtectedRoute>
  );
} 