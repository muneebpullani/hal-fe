import { useQuery, useMutation, useQueryClient, type UseQueryOptions, type UseMutationOptions, useInfiniteQuery } from '@tanstack/react-query';
import { apiClient, fetchChatSnapshots } from '../../lib/api/client';
import { CHAT_ENDPOINTS } from '../../lib/api/endpoints';
import type { 
  Chat, 
  ChatMessage, 
  ChatListResponse, 
  ChatDetailResponse, 
  ChatMessagesResponse,
  CreateChatRequest,
  UpdateChatRequest,
  SendMessageRequest,
  AssignChatRequest,
  ChatFilters,
  ChatStats,
  ChatSnapshot,
  ChatSnapshotResponse
} from '../../types/chat';
import { ChatStatus } from '../../types/chat-snapshot-enums';
import type { ApiResponse, PaginatedResponse } from '../../types/api';

// Mock chat data for development
const mockChats: Chat[] = [
  {
    id: '1',
    platform: 'whatsapp',
    customerId: 'customer-1',
    customerName: 'John Smith',
    customerAvatar: 'https://via.placeholder.com/40',
    status: ChatStatus.OPEN,
    lastMessage: 'Hello, I need help with my order',
    lastMessageAt: '2024-01-15T10:30:00Z',
    assignedTo: 'agent-1',
    unreadCount: 2,
    priority: 'medium',
    tags: ['order', 'support'],
    metadata: { orderId: 'ORD-12345' },
    createdAt: '2024-01-15T09:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: '2',
    platform: 'instagram',
    customerId: 'customer-2',
    customerName: 'Jane Doe',
    customerAvatar: 'https://via.placeholder.com/40',
    status: ChatStatus.OPEN,
    lastMessage: 'Thanks for the help!',
    lastMessageAt: '2024-01-15T09:45:00Z',
    assignedTo: null,
    unreadCount: 0,
    priority: 'low',
    tags: ['feedback'],
    metadata: {},
    createdAt: '2024-01-15T08:30:00Z',
    updatedAt: '2024-01-15T09:45:00Z',
  },
  {
    id: '3',
    platform: 'facebook',
    customerId: 'customer-3',
    customerName: 'Mike Johnson',
    customerAvatar: 'https://via.placeholder.com/40',
    status: ChatStatus.OPEN,
    lastMessage: 'When will my refund be processed?',
    lastMessageAt: '2024-01-15T11:15:00Z',
    assignedTo: null,
    unreadCount: 1,
    priority: 'high',
    tags: ['refund', 'billing'],
    metadata: { orderId: 'ORD-67890' },
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T11:15:00Z',
  },
  {
    id: '4',
    platform: 'web',
    customerId: 'customer-4',
    customerName: 'Sarah Wilson',
    customerAvatar: 'https://via.placeholder.com/40',
    status: ChatStatus.RESOLVED,
    lastMessage: 'Perfect, that solved my issue!',
    lastMessageAt: '2024-01-15T08:20:00Z',
    assignedTo: 'agent-2',
    unreadCount: 0,
    priority: 'medium',
    tags: ['technical', 'resolved'],
    metadata: {},
    createdAt: '2024-01-15T07:00:00Z',
    updatedAt: '2024-01-15T08:20:00Z',
  },
  {
    id: '5',
    platform: 'email',
    customerId: 'customer-5',
    customerName: 'Alice Brown',
    customerAvatar: 'https://via.placeholder.com/40',
    status: ChatStatus.OPEN,
    lastMessage: 'Can you help me with my account settings?',
    lastMessageAt: '2024-01-15T12:00:00Z',
    assignedTo: null,
    unreadCount: 3,
    priority: 'medium',
    tags: ['account', 'settings'],
    metadata: {},
    createdAt: '2024-01-15T11:30:00Z',
    updatedAt: '2024-01-15T12:00:00Z',
  },
  {
    id: '6',
    platform: 'telegram',
    customerId: 'customer-6',
    customerName: 'Bob Wilson',
    customerAvatar: 'https://via.placeholder.com/40',
    status: ChatStatus.OPEN,
    lastMessage: 'I have a question about pricing',
    lastMessageAt: '2024-01-15T13:15:00Z',
    assignedTo: 'agent-1',
    unreadCount: 0,
    priority: 'low',
    tags: ['pricing', 'inquiry'],
    metadata: {},
    createdAt: '2024-01-15T13:00:00Z',
    updatedAt: '2024-01-15T13:15:00Z',
  },
];

// Mock messages data for development
const mockMessages: Record<string, ChatMessage[]> = {
  '1': [
    {
      id: 'msg-1-1',
      chatId: '1',
      content: 'Hello, I need help with my order #ORD-12345',
      type: 'text',
      sender: 'customer',
      timestamp: '2024-01-15T09:00:00Z',
      status: 'read',
      createdAt: '2024-01-15T09:00:00Z',
      updatedAt: '2024-01-15T09:00:00Z',
    },
    {
      id: 'msg-1-2',
      chatId: '1',
      content: 'Hi John! I can help you with your order. What seems to be the issue?',
      type: 'text',
      sender: 'agent',
      timestamp: '2024-01-15T09:05:00Z',
      status: 'read',
      createdAt: '2024-01-15T09:05:00Z',
      updatedAt: '2024-01-15T09:05:00Z',
    },
    {
      id: 'msg-1-3',
      chatId: '1',
      content: 'I ordered a blue shirt but received a red one. Can you help me exchange it?',
      type: 'text',
      sender: 'customer',
      timestamp: '2024-01-15T10:30:00Z',
      status: 'delivered',
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z',
    },
  ],
  '2': [
    {
      id: 'msg-2-1',
      chatId: '2',
      content: 'I love the new product design!',
      type: 'text',
      sender: 'customer',
      timestamp: '2024-01-15T08:30:00Z',
      status: 'read',
      createdAt: '2024-01-15T08:30:00Z',
      updatedAt: '2024-01-15T08:30:00Z',
    },
    {
      id: 'msg-2-2',
      chatId: '2',
      content: 'Thank you so much for the feedback, Jane! We\'re glad you like it.',
      type: 'text',
      sender: 'agent',
      timestamp: '2024-01-15T09:00:00Z',
      status: 'read',
      createdAt: '2024-01-15T09:00:00Z',
      updatedAt: '2024-01-15T09:00:00Z',
    },
    {
      id: 'msg-2-3',
      chatId: '2',
      content: 'Thanks for the help!',
      type: 'text',
      sender: 'customer',
      timestamp: '2024-01-15T09:45:00Z',
      status: 'read',
      createdAt: '2024-01-15T09:45:00Z',
      updatedAt: '2024-01-15T09:45:00Z',
    },
  ],
  '3': [
    {
      id: 'msg-3-1',
      chatId: '3',
      content: 'When will my refund be processed?',
      type: 'text',
      sender: 'customer',
      timestamp: '2024-01-15T11:15:00Z',
      status: 'delivered',
      createdAt: '2024-01-15T11:15:00Z',
      updatedAt: '2024-01-15T11:15:00Z',
    },
  ],
  '4': [
    {
      id: 'msg-4-1',
      chatId: '4',
      content: 'I\'m having trouble logging into my account',
      type: 'text',
      sender: 'customer',
      timestamp: '2024-01-15T07:00:00Z',
      status: 'read',
      createdAt: '2024-01-15T07:00:00Z',
      updatedAt: '2024-01-15T07:00:00Z',
    },
    {
      id: 'msg-4-2',
      chatId: '4',
      content: 'Let me help you with that. Can you try clearing your browser cache?',
      type: 'text',
      sender: 'agent',
      timestamp: '2024-01-15T07:30:00Z',
      status: 'read',
      createdAt: '2024-01-15T07:30:00Z',
      updatedAt: '2024-01-15T07:30:00Z',
    },
    {
      id: 'msg-4-3',
      chatId: '4',
      content: 'Perfect, that solved my issue!',
      type: 'text',
      sender: 'customer',
      timestamp: '2024-01-15T08:20:00Z',
      status: 'read',
      createdAt: '2024-01-15T08:20:00Z',
      updatedAt: '2024-01-15T08:20:00Z',
    },
  ],
  '5': [
    {
      id: 'msg-5-1',
      chatId: '5',
      content: 'Can you help me with my account settings?',
      type: 'text',
      sender: 'customer',
      timestamp: '2024-01-15T12:00:00Z',
      status: 'delivered',
      createdAt: '2024-01-15T12:00:00Z',
      updatedAt: '2024-01-15T12:00:00Z',
    },
  ],
  '6': [
    {
      id: 'msg-6-1',
      chatId: '6',
      content: 'I have a question about pricing',
      type: 'text',
      sender: 'customer',
      timestamp: '2024-01-15T13:15:00Z',
      status: 'read',
      createdAt: '2024-01-15T13:15:00Z',
      updatedAt: '2024-01-15T13:15:00Z',
    },
  ],
};

// Query Keys
export const chatKeys = {
  all: ['chats'] as const,
  lists: () => [...chatKeys.all, 'list'] as const,
  list: (tenantId: string, filters?: ChatFilters) => [...chatKeys.lists(), tenantId, filters] as const,
  details: () => [...chatKeys.all, 'detail'] as const,
  detail: (tenantId: string, chatId: string) => [...chatKeys.details(), tenantId, chatId] as const,
  messages: (tenantId: string, chatId: string) => [...chatKeys.all, 'messages', tenantId, chatId] as const,
  stats: (tenantId: string) => [...chatKeys.all, 'stats', tenantId] as const,
} as const;

// Chat List Query
export function useChats(
  tenantId: string, 
  filters?: ChatFilters,
  options?: Omit<UseQueryOptions<ApiResponse<Chat[]>>, 'queryKey' | 'queryFn'>
) {
  return useQuery<ApiResponse<Chat[]>>({
    queryKey: chatKeys.list(tenantId, filters),
    queryFn: async () => {
      // In development, return filtered mock data
      if (import.meta.env.DEV) {
        let filteredChats = [...mockChats];

        // Apply search filter
        if (filters?.search) {
          const searchTerm = filters.search.toLowerCase();
          const searchType = filters.searchType || 'contact';
          
          filteredChats = filteredChats.filter(chat => {
            const matchesContact = chat.customerName.toLowerCase().includes(searchTerm);
            const matchesMessage = chat.lastMessage?.toLowerCase().includes(searchTerm) || false;
            
            switch (searchType) {
              case 'contact':
                return matchesContact;
              case 'message':
                return matchesMessage;
              default:
                return matchesContact;
            }
          });
        }

        // Apply status filter
        if (filters?.status && filters.status.length > 0) {
          filteredChats = filteredChats.filter(chat => 
            filters.status!.includes(chat.status)
          );
        }

        // Apply platform filter
        if (filters?.platform && filters.platform.length > 0) {
          filteredChats = filteredChats.filter(chat => 
            filters.platform!.includes(chat.platform)
          );
        }

        // Apply priority filter
        if (filters?.priority && filters.priority.length > 0) {
          filteredChats = filteredChats.filter(chat => 
            filters.priority!.includes(chat.priority)
          );
        }

        // Apply assignedTo filter
        if (filters?.assignedTo) {
          if (filters.assignedTo === 'unassigned') {
            filteredChats = filteredChats.filter(chat => !chat.assignedTo);
          } else {
            filteredChats = filteredChats.filter(chat => chat.assignedTo === filters.assignedTo);
          }
        }

        // Apply unreadOnly filter
        if (filters?.unreadOnly) {
          filteredChats = filteredChats.filter(chat => chat.unreadCount > 0);
        }

        return { data: filteredChats, success: true } as ApiResponse<Chat[]>;
      }
      
      const response = await apiClient.get<ApiResponse<Chat[]>>(CHAT_ENDPOINTS.LIST(tenantId), {
        params: filters,
      });
      return response;
    },
    enabled: !!tenantId,
    ...options,
  });
}

// Single Chat Query
export function useChat(
  tenantId: string, 
  chatId: string,
  options?: Omit<UseQueryOptions<ApiResponse<Chat>>, 'queryKey' | 'queryFn'>
) {
  return useQuery<ApiResponse<Chat>>({
    queryKey: chatKeys.detail(tenantId, chatId),
    queryFn: async () => {
      const response = await apiClient.get<ApiResponse<Chat>>(CHAT_ENDPOINTS.DETAIL(tenantId, chatId));
      return response;
    },
    enabled: !!tenantId && !!chatId,
    ...options,
  });
}

// Chat Messages Query
export function useChatMessages(
  tenantId: string, 
  chatId: string,
  options?: Omit<UseQueryOptions<ApiResponse<ChatMessage[]>>, 'queryKey' | 'queryFn'>
) {
  return useQuery<ApiResponse<ChatMessage[]>>({
    queryKey: chatKeys.messages(tenantId, chatId),
    queryFn: async () => {
      // In development, return mock data
      if (import.meta.env.DEV) {
        const messages = mockMessages[chatId] || [];
        return { data: messages, success: true } as ApiResponse<ChatMessage[]>;
      }
      
      const response = await apiClient.get<ApiResponse<ChatMessage[]>>(CHAT_ENDPOINTS.MESSAGES(tenantId, chatId));
      return response;
    },
    enabled: !!tenantId && !!chatId,
    ...options,
  });
}

// Chat Stats Query
export function useChatStats(
  tenantId: string,
  options?: Omit<UseQueryOptions<ApiResponse<ChatStats>>, 'queryKey' | 'queryFn'>
) {
  return useQuery<ApiResponse<ChatStats>>({
    queryKey: chatKeys.stats(tenantId),
    queryFn: async () => {
      // In development, return mock data
      if (import.meta.env.DEV) {
        const mockStats: ChatStats = {
          total: 4,
          active: 3,
          pending: 0,
          resolved: 1,
          closed: 0,
          byPlatform: {
            whatsapp: 1,
            instagram: 1,
            facebook: 1,
            telegram: 0,
            web: 1,
            email: 0,
          },
          byPriority: {
            low: 1,
            medium: 2,
            high: 1,
            urgent: 0,
          },
          averageResponseTime: 2.5,
          satisfactionScore: 4.2,
        };
        return { data: mockStats, success: true } as ApiResponse<ChatStats>;
      }
      
      const response = await apiClient.get<ApiResponse<ChatStats>>(CHAT_ENDPOINTS.STATS(tenantId));
      return response;
    },
    enabled: !!tenantId,
    ...options,
  });
}

// Create Chat Mutation
export function useCreateChat(
  tenantId: string,
  options?: Omit<UseMutationOptions<ApiResponse<Chat>, Error, CreateChatRequest>, 'mutationFn'>
) {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<Chat>, Error, CreateChatRequest>({
    mutationFn: async (chatData: CreateChatRequest) => {
      const response = await apiClient.post<ApiResponse<Chat>>(CHAT_ENDPOINTS.CREATE(tenantId), chatData);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.lists() });
    },
    ...options,
  });
}

// Update Chat Mutation
export function useUpdateChat(
  tenantId: string,
  options?: Omit<UseMutationOptions<ApiResponse<Chat>, Error, { chatId: string; data: UpdateChatRequest }>, 'mutationFn'>
) {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<Chat>, Error, { chatId: string; data: UpdateChatRequest }>({
    mutationFn: async ({ chatId, data }) => {
      // In development, simulate API call
      if (import.meta.env.DEV) {
        const chatIndex = mockChats.findIndex(chat => chat.id === chatId);
        if (chatIndex !== -1) {
          mockChats[chatIndex] = {
            ...mockChats[chatIndex],
            ...data,
            updatedAt: new Date().toISOString(),
          };
          return { data: mockChats[chatIndex], success: true } as ApiResponse<Chat>;
        }
        throw new Error('Chat not found');
      }
      
      const response = await apiClient.put<ApiResponse<Chat>>(CHAT_ENDPOINTS.UPDATE(tenantId, chatId), data);
      return response;
    },
    onSuccess: (_, { chatId }) => {
      queryClient.invalidateQueries({ queryKey: chatKeys.lists() });
      queryClient.invalidateQueries({ queryKey: chatKeys.detail(tenantId, chatId) });
    },
    ...options,
  });
}

// Delete Chat Mutation
export function useDeleteChat(
  tenantId: string,
  options?: Omit<UseMutationOptions<ApiResponse<void>, Error, string>, 'mutationFn'>
) {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<void>, Error, string>({
    mutationFn: async (chatId: string) => {
      const response = await apiClient.delete<ApiResponse<void>>(CHAT_ENDPOINTS.DELETE(tenantId, chatId));
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chatKeys.lists() });
    },
    ...options,
  });
}

// Send Message Mutation
export function useSendMessage(
  tenantId: string,
  options?: Omit<UseMutationOptions<ApiResponse<ChatMessage>, Error, { chatId: string; data: SendMessageRequest }>, 'mutationFn'>
) {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<ChatMessage>, Error, { chatId: string; data: SendMessageRequest }>({
    mutationFn: async ({ chatId, data }) => {
      // In development, simulate API call
      if (import.meta.env.DEV) {
        const newMessage: ChatMessage = {
          id: `msg-${Date.now()}`,
          chatId,
          content: data.content,
          type: data.type || 'text',
          sender: 'agent',
          timestamp: new Date().toISOString(),
          status: 'sent',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        // Add to mock messages
        if (!mockMessages[chatId]) {
          mockMessages[chatId] = [];
        }
        mockMessages[chatId].push(newMessage);
        
        return { data: newMessage, success: true } as ApiResponse<ChatMessage>;
      }
      
      const response = await apiClient.post<ApiResponse<ChatMessage>>(CHAT_ENDPOINTS.SEND_MESSAGE(tenantId, chatId), data);
      return response;
    },
    onSuccess: (_, { chatId }) => {
      queryClient.invalidateQueries({ queryKey: chatKeys.messages(tenantId, chatId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.detail(tenantId, chatId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.lists() });
    },
    ...options,
  });
}

// Assign Chat Mutation
export function useAssignChat(
  tenantId: string,
  options?: Omit<UseMutationOptions<ApiResponse<void>, Error, { chatId: string; data: AssignChatRequest }>, 'mutationFn'>
) {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<void>, Error, { chatId: string; data: AssignChatRequest }>({
    mutationFn: async ({ chatId, data }) => {
      // In development, simulate API call
      if (import.meta.env.DEV) {
        const chatIndex = mockChats.findIndex(chat => chat.id === chatId);
        if (chatIndex !== -1) {
          mockChats[chatIndex] = {
            ...mockChats[chatIndex],
            assignedTo: data.agentId,
            updatedAt: new Date().toISOString(),
          };
        }
        return { data: undefined, success: true } as ApiResponse<void>;
      }
      
      const response = await apiClient.post<ApiResponse<void>>(CHAT_ENDPOINTS.ASSIGN(tenantId, chatId), data);
      return response;
    },
    onSuccess: (_, { chatId }) => {
      queryClient.invalidateQueries({ queryKey: chatKeys.detail(tenantId, chatId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.lists() });
    },
    ...options,
  });
}

// Mark Chat as Read Mutation
export function useMarkChatAsRead(
  tenantId: string,
  options?: Omit<UseMutationOptions<ApiResponse<void>, Error, string>, 'mutationFn'>
) {
  const queryClient = useQueryClient();

  return useMutation<ApiResponse<void>, Error, string>({
    mutationFn: async (chatId: string) => {
      // In development, simulate API call
      if (import.meta.env.DEV) {
        const chatIndex = mockChats.findIndex(chat => chat.id === chatId);
        if (chatIndex !== -1) {
          mockChats[chatIndex] = {
            ...mockChats[chatIndex],
            unreadCount: 0,
            updatedAt: new Date().toISOString(),
          };
        }
        return { data: undefined, success: true } as ApiResponse<void>;
      }
      
      const response = await apiClient.post<ApiResponse<void>>(CHAT_ENDPOINTS.MARK_READ(tenantId, chatId));
      return response;
    },
    onSuccess: (_, chatId) => {
      queryClient.invalidateQueries({ queryKey: chatKeys.detail(tenantId, chatId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.lists() });
    },
    ...options,
  });
}

export function useChatSnapshots(params: Record<string, any>) {
  return useQuery<ChatSnapshotResponse, Error>({
    queryKey: ['chatSnapshots', params],
    queryFn: () => fetchChatSnapshots(params),
  });
}

export function useInfiniteChatSnapshots(params: Record<string, any>, limit: number = 25) {
  return useInfiniteQuery<ChatSnapshotResponse, Error>({
    queryKey: ['chatSnapshots', params],
    queryFn: async ({ pageParam = 0 }) => {
      try {
        // Clean up params to remove undefined values
        const cleanParams: Record<string, any> = {};
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== 'undefined') {
            cleanParams[key] = value;
          }
        });
        
        // Map frontend parameter names to backend parameter names
        const backendParams: Record<string, any> = {
          skip: pageParam,
          limit,
        };
        
        // Map search to query (backend expects 'query')
        if (cleanParams.search) {
          backendParams.query = cleanParams.search;
        }
        
        // Map status to custom column filter (backend doesn't have direct status filter)
        if (cleanParams.status) {
          backendParams.status = cleanParams.status;
        }
        
        // Map platform directly - but skip web_chat as backend doesn't support it
        if (cleanParams.platform && cleanParams.platform !== 'web_chat') {
          backendParams.platform = cleanParams.platform;
        }
        
        console.log('useInfiniteChatSnapshots: Making API call with params:', backendParams);
        const result = await fetchChatSnapshots(backendParams);
        console.log('useInfiniteChatSnapshots: API response:', result);
        
        // Debug: Log chat snapshot details to verify backend updates
        if (result?.data) {
          console.log('🔍 Chat Snapshots from Backend:');
          result.data.forEach((chat: any, index: number) => {
            console.log(`🔍 Chat ${index + 1}:`, {
              chat_id: chat.chat_id,
              last_message: chat.last_message,
              updated_at: chat.updated_at,
              unread_count: chat.unread_count
            });
          });
        }
        
        // Validate the response structure
        if (!result || typeof result !== 'object') {
          console.error('useInfiniteChatSnapshots: Invalid response structure:', result);
          throw new Error('Invalid API response structure');
        }
        
        // Ensure data is an array
        if (!Array.isArray(result.data)) {
          console.error('useInfiniteChatSnapshots: data is not an array:', result.data);
          result.data = [];
        }
        
        // Filter out invalid chat snapshots
        result.data = result.data.filter(chat => {
          if (!chat || typeof chat !== 'object' || !chat.chat_id) {
            console.warn('useInfiniteChatSnapshots: Filtering out invalid chat:', chat);
            return false;
          }
          return true;
        });
        
        return result;
      } catch (error) {
        console.error('useInfiniteChatSnapshots: API error:', error);
        throw error;
      }
    },
    getNextPageParam: (lastPage, allPages) => {
      // Check if lastPage has the expected structure
      if (!lastPage || !lastPage.data || !Array.isArray(lastPage.data)) {
        console.warn('useInfiniteChatSnapshots: Invalid page structure:', lastPage);
        return undefined;
      }
      
      // Check if lastPage has meta information
      if (!lastPage.meta || typeof lastPage.meta.total_count !== 'number') {
        console.warn('useInfiniteChatSnapshots: Invalid meta structure:', lastPage.meta);
        return undefined;
      }
      
      const loaded = allPages.reduce((acc, page) => {
        // Safely check if page.data exists and is an array
        if (page && page.data && Array.isArray(page.data)) {
          return acc + page.data.length;
        }
        return acc;
      }, 0);
      
      return loaded < lastPage.meta.total_count ? loaded : undefined;
    },
    initialPageParam: 0,
  });
} 