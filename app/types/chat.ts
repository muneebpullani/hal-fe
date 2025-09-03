import type { BaseEntity } from './common';
import { ChatHandler, ChatStatus } from './chat-snapshot-enums';

export interface Chat extends BaseEntity {
  id: string;
  platform: ChatPlatform;
  customerId: string;
  customerName: string;
  customerAvatar?: string;
  status: ChatStatus;
  lastMessage?: string;
  lastMessageAt?: string;
  assignedTo?: string | null;
  unreadCount: number;
  priority: ChatPriority;
  tags: string[];
  metadata: Record<string, any>;
}

export interface ChatMessage extends BaseEntity {
  id: string;
  chatId: string;
  content: string;
  type: MessageType;
  sender: MessageSender;
  timestamp: string;
  status: MessageStatus;
  metadata?: Record<string, any>;
}

export interface ChatAssignment {
  chatId: string;
  agentId: string;
  assignedAt: string;
  assignedBy: string;
}

export type ChatPlatform = 'whatsapp' | 'instagram' | 'facebook' | 'telegram' | 'web' | 'email';
export type ChatPriority = 'low' | 'medium' | 'high' | 'urgent';
export type MessageType = 'text' | 'image' | 'file' | 'audio' | 'video' | 'location' | 'contact';
export type MessageSender = 'customer' | 'agent' | 'ai' | 'system';
export type MessageStatus = 'sent' | 'delivered' | 'read' | 'failed';

// API Response types
export interface ChatListResponse {
  data: Chat[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ChatDetailResponse {
  data: Chat;
}

export interface ChatMessagesResponse {
  data: ChatMessage[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Request types
export interface CreateChatRequest {
  platform: ChatPlatform;
  customerId: string;
  customerName: string;
  customerAvatar?: string;
  initialMessage?: string;
  priority?: ChatPriority;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateChatRequest {
  status?: ChatStatus;
  priority?: ChatPriority;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface SendMessageRequest {
  content: string;
  type?: MessageType;
  metadata?: Record<string, any>;
}

export interface AssignChatRequest {
  agentId: string;
  reason?: string;
}

// Filter and search types
export interface ChatFilters {
  status?: ChatStatus[];
  platform?: ChatPlatform[];
  priority?: ChatPriority[];
  assignedTo?: string;
  tags?: string[];
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  searchType?: 'contact' | 'message';
  unreadOnly?: boolean;
}

export interface ChatStats {
  total: number;
  active: number;
  pending: number;
  resolved: number;
  closed: number;
  byPlatform: Record<ChatPlatform, number>;
  byPriority: Record<ChatPriority, number>;
  averageResponseTime: number;
  satisfactionScore: number;
}

// --- Chat Snapshot Types (from backend schema) ---
export interface LastMessage {
  id: string;
  type: string; // Consider using a WaMessageTypes enum if available
  sender: string; // PlatformEnum
  content: string;
  timestamp: number;
}

export interface ContactSnapshot {
  name?: string;
  avatar_url?: string;
  phone_number?: string;
}

export interface ChatSnapshot {
  id?: string;
  chat_id: string;
  tenant_id: string;
  contact_id: string;
  platform: string; // PlatformEnum
  last_active?: number;
  last_message: LastMessage;
  unread_count: number;
  read_upto?: string;
  contact_snapshot: ContactSnapshot;
  custom_columns?: Record<string, { value: string; category?: string }>;
  tags?: string[];
  notes: string;
  assigned_to?: string | null;
  team_id?: string;
  handled_by: ChatHandler;
  status: ChatStatus;
  is_archived: boolean;
  is_muted: boolean;
  pinned_at?: number;
  updated_at: number;
  created_at: number;
}

export interface ChatSnapshotResponse {
  data: ChatSnapshot[];
  meta: {
    total_count: number;
    skip: number;
    limit: number;
    [key: string]: any;
  };
} 