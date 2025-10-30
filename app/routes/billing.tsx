import { ProtectedRoute } from '../components/ProtectedRoute';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('BILLING');

export default function Billing() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">Billing - Coming Soon</h1>
      </div>
    </ProtectedRoute>
  );
} 