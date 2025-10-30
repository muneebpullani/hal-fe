import { useParams } from "react-router";
import { useState, useEffect } from "react";
import { Card } from "~/components/ui/card";
import { MessageCircle, Settings } from "lucide-react";
import { ChatboxProvider } from "~/contexts/chatbox/ChatboxProvider";
import { UserProvider } from "~/contexts/chatbox/UserProvider";
import { MessageProvider } from "~/contexts/chatbox/MessageProvider";
import { HandoffProvider } from "~/contexts/chatbox/HandoffProvider";
import { TypingProvider } from "~/contexts/chatbox/TypingProvider";
import { WebChatInterface } from "~/components/webchat/WebChatInterface";
import { useChatbox } from "~/contexts/chatbox/ChatboxProvider";
import { useWebchatFCM } from "~/hooks/fcm/useWebchatFCM";
import { 
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/components/ui/empty";
import { Button } from "~/components/ui/button";
import { ErrorBoundary } from "~/components/ErrorBoundary";
import { createMetaByKey } from "~/lib/utils/page-titles";

export const meta = createMetaByKey('PUBLIC_CHAT');

// Direct MessageProvider without wrapper to avoid circular dependency
function DirectMessageProvider({ children, tenantSlug }: { children: React.ReactNode; tenantSlug: string }) {
  return (
    <MessageProvider tenantSlug={tenantSlug}>
      {children}
    </MessageProvider>
  );
}

// Enhanced Public Chat Component
function EnhancedChatWidget({ tenantSlug }: { tenantSlug: string }) {
  const { isLoading, error } = useChatbox();
  const [messages, setMessages] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  // FCM integration for real-time updates
  const { currentChatId } = useWebchatFCM({
    onMessage: (messageData, incomingChatId) => {
      console.log('📨 Webchat: Received new message:', messageData);
      if (!currentChatId || currentChatId === incomingChatId) {
        setMessages(prev => [...prev, messageData]);
      }
    },
    onTyping: (typing, incomingChatId) => {
      console.log('⌨️ Webchat: Typing indicator:', typing);
      if (!currentChatId || currentChatId === incomingChatId) {
        setIsTyping(typing);
      }
    },
    onChatFocus: (incomingChatId) => {
      console.log('🎯 Webchat: Chat focus requested:', incomingChatId);
      // Handle chat focus if needed
    }
  });

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Card className="p-8 shadow-lg">
          <div className="text-center">
            <MessageCircle className="h-16 w-16 mx-auto mb-4 text-muted-foreground animate-pulse" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Connecting to Chat</h1>
            <p className="text-muted-foreground">Setting up your conversation...</p>
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    // Check if this is a webchat disabled error
    const isWebchatDisabled = error.includes('Tenant not found or web chat not enabled') || 
                             error.includes('Request failed with status code 404');
    
    if (isWebchatDisabled) {
      return (
        <div className="h-screen flex items-center justify-center bg-background p-4">
          <Card className="max-w-md w-full shadow-lg">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Settings className="h-12 w-12 text-muted-foreground" />
                </EmptyMedia>
                <EmptyTitle>Webchat Not Available</EmptyTitle>
                <EmptyDescription>
                  Webchat is currently disabled for this organization.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="ghost" size="sm" onClick={() => window.location.reload()}>
                  Try Again
                </Button>
              </EmptyContent>
            </Empty>
          </Card>
        </div>
      );
    }
    
    // Generic error display
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Card className="p-8 shadow-lg">
          <div className="text-center">
            <MessageCircle className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Connection Error</h1>
            <p className="text-muted-foreground">{error}</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-background">
      <div className="h-full w-full flex items-center justify-center p-4">
        {/* Centered Chat Container */}
        <div className="w-full max-w-4xl h-full max-h-[800px] flex flex-col bg-white rounded-xl shadow-lg border border-neutral-200">
          {/* Header */}
          <div className="bg-white px-6 py-4 flex items-center justify-between rounded-t-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-neutral-900 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">HA</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-neutral-900">Web Chat Support</h1>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-neutral-600">{tenantSlug}</span>
                  <span className="text-xs bg-neutral-100 text-neutral-700 px-2 py-1 rounded-full">
                    Online
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Chat Interface */}
          <div className="flex-1 overflow-hidden">
            <WebChatInterface className="h-full rounded-b-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PublicChat() {
  const { tenantSlug } = useParams();

  if (!tenantSlug) {
    return (
      <div className="h-screen flex items-center justify-center bg-neutral-50">
        <Card className="p-8 shadow-lg border-neutral-200">
          <div className="text-center">
            <MessageCircle className="h-16 w-16 mx-auto mb-4 text-neutral-400" />
            <h1 className="text-2xl font-bold text-neutral-900 mb-2">Invalid Tenant</h1>
            <p className="text-neutral-500">Tenant slug is required to access the chat</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <ChatboxProvider tenantSlug={tenantSlug}>
        <UserProvider>
          <ErrorBoundary>
            <DirectMessageProvider tenantSlug={tenantSlug}>
              <HandoffProvider tenantSlug={tenantSlug}>
                <TypingProvider>
                  <EnhancedChatWidget tenantSlug={tenantSlug} />
                </TypingProvider>
              </HandoffProvider>
            </DirectMessageProvider>
          </ErrorBoundary>
        </UserProvider>
      </ChatboxProvider>
    </ErrorBoundary>
  );
}