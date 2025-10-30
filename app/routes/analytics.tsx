import { TenantProtectedRoute } from '../components/TenantProtectedRoute';
import { Button } from '../components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '../components/ui/empty';
import { BarChart3, TrendingUp } from 'lucide-react';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('ANALYTICS');

export default function Analytics() {
  return (
    <TenantProtectedRoute>
      <div className="flex items-center justify-center min-h-[60vh]">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BarChart3 className="h-8 w-8" />
            </EmptyMedia>
            <EmptyTitle>Analytics</EmptyTitle>
            <EmptyDescription>
              Analytics and reporting features are currently under development. You'll be able to view detailed insights, performance metrics, and comprehensive reports about your AI interactions soon.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button disabled>
              <TrendingUp className="w-4 h-4 mr-2" />
              View Analytics
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    </TenantProtectedRoute>
  );
} 