import { Badge } from './badge';
import { Button } from './button';

interface FCMStatusBadgeProps {
  /** Current FCM token status */
  status: 'loading' | 'active' | 'expired' | 'error' | 'inactive';
  /** Callback when refresh button is clicked */
  onRefresh?: () => void;
  /** Whether the refresh button should be disabled */
  disabled?: boolean;
  /** Additional CSS classes */
  className?: string;
}

export function FCMStatusBadge({
  status,
  onRefresh,
  disabled = false,
  className = ''
}: FCMStatusBadgeProps) {
  const getStatusVariant = () => {
    switch (status) {
      case 'active':
        return 'default';
      case 'loading':
        return 'outline';
      case 'expired':
        return 'secondary';
      case 'error':
        return 'destructive';
      case 'inactive':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'loading':
        return 'Loading...';
      case 'active':
        return 'Active';
      case 'expired':
        return 'Expired';
      case 'error':
        return 'Error';
      case 'inactive':
        return 'Inactive';
      default:
        return 'Unknown';
    }
  };

  const getButtonText = () => {
    switch (status) {
      case 'loading':
        return 'Refreshing...';
      default:
        return 'Refresh FCM Token';
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Badge variant={getStatusVariant()}>
        FCM: {getStatusText()}
      </Badge>
      {onRefresh && (
        <Button 
          size="sm" 
          variant="outline" 
          onClick={onRefresh}
          disabled={disabled || status === 'loading'}
        >
          {getButtonText()}
        </Button>
      )}
    </div>
  );
}
