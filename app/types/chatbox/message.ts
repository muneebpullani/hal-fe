// Message types for chatbox functionality
export interface Message {
  id: string;
  text?: string;
  sender: string;
  type: 'user' | 'ai' | 'human-agent' | 'notification' | 'system' | 'workflow';
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed' | 'retrying';
  timestamps: {
    sentAt: Date;
    receivedAt?: Date;
    deliveredAt?: Date;
    readAt?: Date;
  };
  media?: MediaFile[];
  notificationData?: {
    title?: string;
    body?: string;
  };
  systemData?: {
    status?: string;
  };
  workflowData?: {
    type?: string;
  };
}

export interface MediaFile {
  id: string;
  filename: string;
  type: 'image' | 'video' | 'audio' | 'document';
  size: number;
  preview_url?: string;
  download_url?: string;
  caption?: string;
}


