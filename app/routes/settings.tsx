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
import { Settings as SettingsIcon, Cog } from 'lucide-react';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('SETTINGS');

export default function Settings() {
  return (
    <TenantProtectedRoute>
      <div className="flex items-center justify-center min-h-[60vh]">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SettingsIcon className="h-8 w-8" />
            </EmptyMedia>
            <EmptyTitle>Settings</EmptyTitle>
            <EmptyDescription>
              Settings and configuration options are currently under development. You'll be able to customize your preferences, manage integrations, and configure system settings soon.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button disabled>
              <Cog className="w-4 h-4 mr-2" />
              Configure Settings
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    </TenantProtectedRoute>
  );
} 