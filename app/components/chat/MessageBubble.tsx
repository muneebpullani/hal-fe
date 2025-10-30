import { Badge } from "~/components/ui/badge";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import { Button } from "~/components/ui/button";
import { Bell, Check, CheckCheck, Clock, AlertCircle, RotateCcw, Download, Play, Pause, Settings, GitBranch } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "~/components/ui/tooltip";
import type { Message } from "~/types/chatbox/message";
import { getInitials, getAvatarColor } from "~/lib/utils";
import { useState } from "react";

interface MessageBubbleProps {
  message: Message;
  isOwnMessage?: boolean;
  onRetry?: (messageId: string) => void;
}

export function MessageBubble({ message, isOwnMessage = false, onRetry }: MessageBubbleProps) {
  const [audioPlaying, setAudioPlaying] = useState<string | null>(null);
  const isHumanAgent = message.type === "human-agent";
  const isNotification = message.type === "notification";
  const isSystem = message.type === "system";
  const isWorkflow = message.type === "workflow";
  
  // Get avatar props
  const avatarProps = {
    initials: getInitials(message.sender),
    color: getAvatarColor(message.sender),
    alt: message.sender
  };

  // Get status icon based on message status
  const getStatusIcon = () => {
    switch (message.status) {
      case 'sending':
        return <Clock className="h-2.5 w-2.5 text-muted-foreground animate-pulse" />;
      case 'sent':
        return <Check className="h-2.5 w-2.5 text-muted-foreground" />;
      case 'delivered':
        return <CheckCheck className="h-2.5 w-2.5 text-blue-500" />;
      case 'read':
        return <CheckCheck className="h-2.5 w-2.5 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-2.5 w-2.5 text-red-500" />;
      case 'retrying':
        return <RotateCcw className="h-2.5 w-2.5 text-orange-500 animate-spin" />;
      default:
        return null;
    }
  };

  // Format timestamp for tooltip
  const formatTimestamp = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(date);
  };

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Handle audio play/pause
  const handleAudioToggle = (mediaId: string, audioElement: HTMLAudioElement) => {
    if (audioPlaying === mediaId) {
      audioElement.pause();
      setAudioPlaying(null);
    } else {
      audioElement.play();
      setAudioPlaying(mediaId);
      audioElement.onended = () => setAudioPlaying(null);
    }
  };

  // Download media file
  const downloadMedia = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Render media attachments
  const renderMediaAttachments = () => {
    if (!message.media || message.media.length === 0) {
      return null;
    }

    return (
      <div className="mt-2 space-y-2">
        {message.media.map((media) => (
          <div key={media.id} className="border rounded-lg overflow-hidden bg-background/50">
            {media.type === 'image' && (
              <div className="relative">
                <img 
                  src={media.preview_url || media.download_url} 
                  alt={media.filename}
                  className="w-full max-w-sm h-auto object-cover cursor-pointer"
                  onClick={() => {
                    if (media.download_url) {
                      window.open(media.download_url, '_blank');
                    }
                  }}
                />
                {media.caption && (
                  <div className="p-2 bg-black/50 text-white text-sm">
                    {media.caption}
                  </div>
                )}
              </div>
            )}
            
            {media.type === 'video' && (
              <div className="relative">
                <video 
                  src={media.preview_url || media.download_url}
                  controls
                  className="w-full max-w-sm h-auto"
                  preload="metadata"
                />
                {media.caption && (
                  <div className="p-2 bg-background/90 text-foreground text-sm border-t">
                    {media.caption}
                  </div>
                )}
              </div>
            )}
            
            {media.type === 'audio' && (
              <div className="p-3 flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    const audio = e.currentTarget.parentElement?.querySelector('audio') as HTMLAudioElement;
                    if (audio) {
                      handleAudioToggle(media.id, audio);
                    }
                  }}
                  className="flex-shrink-0"
                >
                  {audioPlaying === media.id ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{media.filename}</div>
                  <div className="text-xs text-muted-foreground">{formatFileSize(media.size)}</div>
                  {media.caption && (
                    <div className="text-xs text-muted-foreground mt-1">{media.caption}</div>
                  )}
                </div>
                <audio 
                  src={media.preview_url || media.download_url}
                  className="hidden"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (media.download_url) {
                      downloadMedia(media.download_url, media.filename);
                    }
                  }}
                  className="flex-shrink-0"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            )}
            
            {media.type === 'document' && (
              <div className="p-3 flex items-center gap-3">
                <div className="flex-shrink-0 w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                  📄
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{media.filename}</div>
                  <div className="text-xs text-muted-foreground">{formatFileSize(media.size)}</div>
                  {media.caption && (
                    <div className="text-xs text-muted-foreground mt-1">{media.caption}</div>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (media.download_url) {
                      downloadMedia(media.download_url, media.filename);
                    }
                  }}
                  className="flex-shrink-0"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };
  
  return (
    <TooltipProvider>
      <div className={`flex gap-2 ${isOwnMessage ? "flex-row-reverse" : "flex-row"}`}>
        {/* Avatar - only for received messages */}
        {!isOwnMessage && (
          <Avatar className="h-8 w-8 flex-shrink-0">
            <AvatarFallback className={`text-xs font-medium text-white ${avatarProps.color}`}>
              {avatarProps.initials}
            </AvatarFallback>
          </Avatar>
        )}

        {/* Message Content */}
        <div className={`flex flex-col max-w-[70%] ${isOwnMessage ? 'items-end' : 'items-start'}`}>
          {/* Sender Name */}
          {!isOwnMessage && (
            <span className="text-xs text-muted-foreground mb-1">
              {message.sender}
            </span>
          )}

          {/* Message Bubble */}
          <div className={`px-3 py-2 rounded-lg relative ${
            isOwnMessage 
              ? 'bg-primary text-primary-foreground rounded-l-lg rounded-tr-lg' 
              : getMessageStyles(message.type)
          }`}>
            {isHumanAgent && (
              <Badge variant="secondary" className="mb-1 text-xs">Human Agent</Badge>
            )}
            {isNotification && (
              <div className="flex items-center gap-1 mb-1">
                <Bell className="h-3 w-3" />
                <Badge variant="outline" className="text-xs">Notification</Badge>
              </div>
            )}
            {isSystem && (
              <div className="flex items-center gap-1 mb-1">
                <Settings className="h-3 w-3" />
                <Badge variant="outline" className="text-xs">System</Badge>
              </div>
            )}
            {isWorkflow && (
              <div className="flex items-center gap-1 mb-1">
                <GitBranch className="h-3 w-3" />
                <Badge variant="outline" className="text-xs">Workflow</Badge>
              </div>
            )}
            {isNotification && message.notificationData?.title && (
              <div className="font-semibold text-xs mb-1">{message.notificationData.title}</div>
            )}
            {isSystem && message.systemData?.status && (
              <div className="font-semibold text-xs mb-1">Status: {message.systemData.status}</div>
            )}
            {isWorkflow && message.workflowData?.type && (
              <div className="font-semibold text-xs mb-1">Event: {message.workflowData.type}</div>
            )}
            
            {/* Message Text */}
            {message.text && (
              <div className="flex items-end justify-between gap-2">
                <p className="text-sm whitespace-pre-wrap break-words flex-1">
                  {message.text}
                </p>
              
                {/* Receipt icons and timestamp inside bubble for own messages */}
                {isOwnMessage && (
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <span className="text-xs opacity-70 text-[10px]">
                      {formatTimestamp(message.timestamps.sentAt)}
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex items-center">
                          {getStatusIcon()}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <div className="text-xs">
                          <div>Sent: {formatTimestamp(message.timestamps.sentAt)}</div>
                          {message.timestamps.receivedAt && (
                            <div>Received: {formatTimestamp(message.timestamps.receivedAt)}</div>
                          )}
                          {message.timestamps.deliveredAt && (
                            <div>Delivered: {formatTimestamp(message.timestamps.deliveredAt)}</div>
                          )}
                          {message.timestamps.readAt && (
                            <div>Read: {formatTimestamp(message.timestamps.readAt)}</div>
                          )}
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                )}

                {/* Timestamp for received messages */}
                {!isOwnMessage && (
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <span className="text-xs opacity-70 text-[10px]">
                      {formatTimestamp(message.timestamps.sentAt)}
                    </span>
                  </div>
                )}
              </div>
            )}
            
            {/* Media Attachments */}
            {renderMediaAttachments()}
            
            {/* Timestamp for messages without text but with media */}
            {!message.text && (message.media && message.media.length > 0) && (
              <div className={`flex items-center gap-1 mt-2 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                <span className="text-xs opacity-70">
                  {formatTimestamp(message.timestamps.sentAt)}
                </span>
                {isOwnMessage && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center">
                        {getStatusIcon()}
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-xs">
                        <div>Sent: {formatTimestamp(message.timestamps.sentAt)}</div>
                        {message.timestamps.receivedAt && (
                          <div>Received: {formatTimestamp(message.timestamps.receivedAt)}</div>
                        )}
                        {message.timestamps.deliveredAt && (
                          <div>Delivered: {formatTimestamp(message.timestamps.deliveredAt)}</div>
                        )}
                        {message.timestamps.readAt && (
                          <div>Read: {formatTimestamp(message.timestamps.readAt)}</div>
                        )}
                      </div>
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            )}
          </div>

          {/* Message Status and Actions */}
          <div className={`flex items-center gap-1 mt-1 ${
            isOwnMessage ? 'flex-row-reverse' : 'flex-row'
          }`}>
            {/* Retry button for failed messages */}
            {message.status === 'failed' && onRetry && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRetry(message.id)}
                className="h-6 px-2 text-xs text-destructive hover:text-destructive"
              >
                Retry
              </Button>
            )}
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

function getMessageStyles(type: string) {
  switch (type) {
    case "user":
      return "bg-primary text-primary-foreground";
    case "ai":
      return "bg-muted text-foreground";
    case "human-agent":
      return "bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100";
    case "notification":
      return "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-900 dark:text-yellow-100 border-yellow-200 dark:border-yellow-800";
    case "system":
      return "bg-orange-50 dark:bg-orange-900/20 text-orange-900 dark:text-orange-100 border-orange-200 dark:border-orange-800";
    case "workflow":
      return "bg-purple-50 dark:bg-purple-900/20 text-purple-900 dark:text-purple-100 border-purple-200 dark:border-purple-800";
    default:
      return "bg-muted text-foreground";
  }
}


