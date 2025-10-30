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
import { Users, Plus } from 'lucide-react';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('TEAM');

export default function Team() {
  return (
    <TenantProtectedRoute>
      <div className="flex items-center justify-center min-h-[60vh]">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Users className="h-8 w-8" />
          </EmptyMedia>
          <EmptyTitle>Team Management</EmptyTitle>
          <EmptyDescription>
            Team management features are currently under development. You'll be able to invite team members, manage roles, and collaborate on projects soon.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button disabled>
            <Plus className="w-4 h-4 mr-2" />
            Invite Team Members
          </Button>
        </EmptyContent>
      </Empty>
      </div>
    </TenantProtectedRoute>
  );
}










