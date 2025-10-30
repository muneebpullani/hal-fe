import { ProtectedRoute } from '../components/ProtectedRoute';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('PLATFORMS');

export default function Platforms() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">Platforms - Coming Soon</h1>
      </div>
    </ProtectedRoute>
  );
} 