import React from 'react';
import { Button } from '~/components/ui/button';
import { MessageSquareMore, Loader2 } from 'lucide-react';
import { useHandoff } from '~/contexts/chatbox/HandoffProvider';

export function HandoffButton() {
  const { handoffStatus, requestHandoffToHuman, cancelHandoffRequest, isLoading } = useHandoff();

  const handleHandoff = async () => {
    try {
      if (handoffStatus === 'requested' || handoffStatus === 'in_progress') {
        await cancelHandoffRequest();
      } else {
        await requestHandoffToHuman('User requested handoff to human agent', 'medium');
      }
    } catch (error) {
      console.error('Handoff action failed:', error);
    }
  };

  const getButtonText = () => {
    switch (handoffStatus) {
      case 'requested':
        return 'Cancel Handoff';
      case 'in_progress':
        return 'Handoff in Progress';
      case 'completed':
        return 'Handoff Completed';
      case 'cancelled':
        return 'Request Handoff';
      default:
        return 'Request Handoff';
    }
  };

  const getButtonVariant = () => {
    switch (handoffStatus) {
      case 'requested':
      case 'in_progress':
        return 'destructive' as const;
      case 'completed':
        return 'secondary' as const;
      default:
        return 'outline' as const;
    }
  };

  const isDisabled = handoffStatus === 'completed' || handoffStatus === 'in_progress' || isLoading;

  return (
    <Button 
      variant={getButtonVariant()} 
      size="sm" 
      onClick={handleHandoff}
      disabled={isDisabled}
      className="flex items-center gap-2"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <MessageSquareMore className="h-4 w-4" />
      )}
      {getButtonText()}
    </Button>
  );
}
