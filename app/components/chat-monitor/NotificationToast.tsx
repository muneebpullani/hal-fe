import { toast } from 'sonner';
import { NotificationDisplay, useNotificationDisplay, type FCMNotificationData } from '~/components/common/NotificationDisplay';

export function NotificationToast() {
  const { notifications, addNotification, removeNotification } = useNotificationDisplay();
  
  // TODO: Integrate with new FCM system when needed
  // This component can be updated to use useMonitorFCM hook for dashboard notifications
  
  return (
    <>
      {/* FCM Notifications Display */}
      {notifications.length > 0 && (
        <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
          {notifications.map((notification, index) => (
            <NotificationDisplay
              key={`${notification.type}-${notification.timestamp}-${index}`}
              notification={notification}
              platform="dashboard"
              onDismiss={() => removeNotification(index)}
            />
          ))}
        </div>
      )}
    </>
  );
}