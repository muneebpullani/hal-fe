import { Badge } from "~/components/ui/badge";
import { Card, CardContent } from "~/components/ui/card";
import { AlertCircle, Clock, CheckCircle, Info } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Message } from "~/types/chatbox/message";

interface SystemMessageProps {
  message: Message;
}

export function SystemMessage({ message }: SystemMessageProps) {
  const { systemData, timestamps } = message;
  
  if (!systemData) {
    return null;
  }

  // Get appropriate icon and color based on status
  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'completed':
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed':
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Info className="h-4 w-4 text-blue-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800';
      case 'completed':
      case 'success':
        return 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800';
      case 'failed':
      case 'error':
        return 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800';
      default:
        return 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800';
    }
  };

  const getBadgeVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'outline';
      case 'completed':
      case 'success':
        return 'default';
      case 'failed':
      case 'error':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="flex justify-center my-4">
      <Card className={`max-w-md border ${getStatusColor(systemData.status)}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {getStatusIcon(systemData.status)}
            <div className="flex-1 space-y-2">
              {/* Status and ID */}
              <div className="flex items-center justify-between gap-2">
                <Badge variant={getBadgeVariant(systemData.status)} className="text-xs">
                  {systemData.status.charAt(0).toUpperCase() + systemData.status.slice(1)}
                </Badge>
                {systemData.request_id && (
                  <span className="text-xs text-muted-foreground font-mono">
                    {systemData.request_id}
                  </span>
                )}
              </div>

              {/* Main message */}
              <div className="text-sm">
                {systemData.message || message.text}
              </div>

              {/* Reason if available */}
              {systemData.reason && (
                <div className="text-xs text-muted-foreground">
                  <span className="font-medium">Reason:</span> {systemData.reason}
                </div>
              )}

              {/* Timestamp */}
              <div className="text-xs text-muted-foreground">
                {formatDistanceToNow(timestamps.sentAt, { addSuffix: true })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


