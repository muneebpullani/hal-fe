import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { Badge } from "~/components/ui/badge";
import { ModeToggle } from "~/components/mode-toggle";
import { HandoffButton } from "./HandoffButton";
import { AuthButton } from "./AuthButton";
import { NotificationBadge } from "~/components/ui/notification-badge";
import { useAuth } from "~/contexts/AuthContext";
import { BackgroundNotificationHandler } from "~/lib/chatbox/background-notification-handler";
import { useState, useEffect } from "react";

interface ChatHeaderProps {
  tenantSlug?: string;
  onShowAuthPrompt?: () => void;
}

export function ChatHeader({ tenantSlug, onShowAuthPrompt }: ChatHeaderProps) {
  // Keep auth hook to ensure badge/auth state stays reactive, even if we don't use `user` directly
  useAuth();
  const [backgroundNotificationCount, setBackgroundNotificationCount] = useState(0);

  useEffect(() => {
    const getNotificationCount = async () => {
      try {
        const count = await BackgroundNotificationHandler.getBackgroundNotificationCount();
        setBackgroundNotificationCount(count);
      } catch (error) {
        console.error('Error getting background notification count:', error);
        setBackgroundNotificationCount(0);
      }
    };

    getNotificationCount();
  }, []);

  const handleNotificationClick = () => {
    // Process background notifications when badge is clicked
    // This will be handled by the Firebase context
    console.log('Notification badge clicked');
  };

  return (
    <div className="flex items-center justify-between px-2 md:px-4 py-2 border-b gap-3">
      {/* Left section: grid for strict alignment */}
      <div className="grid grid-cols-[auto,1fr] grid-rows-[auto_auto_auto] items-center gap-x-3 min-w-0">
        {/* Avatar, centered to the agent name row */}
        <div className="row-start-2 self-center relative">
          <Avatar className="h-9 w-9">
            <AvatarImage src="/agent-avatar.jpg" />
            <AvatarFallback className="text-sm font-medium">HA</AvatarFallback>
          </Avatar>
          <span
            className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-background"
            aria-label="Online"
            title="Online"
          />
        </div>
        {/* Account badge in text column */}
        {tenantSlug && (
          <Badge variant="secondary" className="text-[10px] w-max truncate col-start-2">Account: {tenantSlug}</Badge>
        )}
        {/* Name + type in same column */}
        <div className="col-start-2 flex items-center gap-2 min-w-0">
          <h2 className="font-semibold truncate">Hal</h2>
          <Badge variant="outline" className="text-[10px]">AI Agent</Badge>
        </div>
        {/* Handoff button under name, aligned with text column */}
        <div className="col-start-2 mt-1">
          <HandoffButton />
        </div>
      </div>

      {/* Right section: aligned to right */}
      <div className="flex flex-col items-end gap-1 text-right">
        <div className="flex items-center gap-1">
          <NotificationBadge 
            count={backgroundNotificationCount} 
            onClick={handleNotificationClick}
          />
          <div className="scale-75">
            <ModeToggle />
          </div>
        </div>
        <AuthButton onShowAuthPrompt={onShowAuthPrompt} />
      </div>
    </div>
  );
}


