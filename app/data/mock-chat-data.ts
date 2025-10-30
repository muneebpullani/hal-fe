// Mock data for chat sessions
export const mockChatSessions = [
  {
    id: 'chat-1',
    userId: 'user-123',
    userName: 'John Doe',
    userEmail: 'john@example.com',
    status: 'active',
    lastMessage: 'I need help with my order',
    lastMessageTime: '2 minutes ago',
    messageCount: 12,
    startedAt: '10:30 AM',
    agentId: 'agent-1',
    agentName: 'Sarah Wilson',
    priority: 'normal',
    tags: ['order', 'support']
  },
  {
    id: 'chat-2',
    userId: 'user-456',
    userName: 'Jane Smith',
    userEmail: 'jane@example.com',
    status: 'waiting',
    lastMessage: 'Hello, I have a question about billing',
    lastMessageTime: '5 minutes ago',
    messageCount: 3,
    startedAt: '10:25 AM',
    agentId: null,
    agentName: null,
    priority: 'high',
    tags: ['billing', 'urgent']
  },
  {
    id: 'chat-3',
    userId: 'user-789',
    userName: 'Mike Johnson',
    userEmail: 'mike@example.com',
    status: 'resolved',
    lastMessage: 'Thank you for your help!',
    lastMessageTime: '1 hour ago',
    messageCount: 8,
    startedAt: '9:15 AM',
    agentId: 'agent-2',
    agentName: 'Tom Brown',
    priority: 'low',
    tags: ['resolved', 'satisfied']
  },
  {
    id: 'chat-4',
    userId: 'user-101',
    userName: 'Alice Brown',
    userEmail: 'alice@example.com',
    status: 'active',
    lastMessage: 'Can you help me with the refund process?',
    lastMessageTime: '3 minutes ago',
    messageCount: 15,
    startedAt: '10:20 AM',
    agentId: 'agent-1',
    agentName: 'Sarah Wilson',
    priority: 'normal',
    tags: ['refund', 'support']
  }
];

// Mock messages for each chat session
export const mockMessages = {
  'chat-1': [
    {
      id: 'msg-1',
      text: 'Hello! I need help with my order #12345. It seems to be delayed.',
      sender: 'user',
      timestamp: '10:30 AM',
      status: 'delivered'
    },
    {
      id: 'msg-2',
      text: 'Hi John! I\'d be happy to help you with your order. Let me check the status for you.',
      sender: 'agent',
      timestamp: '10:31 AM',
      status: 'delivered'
    },
    {
      id: 'msg-3',
      text: 'I can see that your order is currently being processed and should ship within the next 2-3 business days. The delay was due to high demand for this item.',
      sender: 'agent',
      timestamp: '10:32 AM',
      status: 'delivered'
    },
    {
      id: 'msg-4',
      text: 'Thank you for the update! That\'s helpful to know.',
      sender: 'user',
      timestamp: '10:33 AM',
      status: 'delivered'
    },
    {
      id: 'msg-5',
      text: 'You\'re welcome! I\'ve also set up email notifications so you\'ll be notified as soon as it ships. Is there anything else I can help you with today?',
      sender: 'agent',
      timestamp: '10:34 AM',
      status: 'delivered'
    },
    {
      id: 'msg-6',
      text: 'Actually, yes. Can you tell me what the estimated delivery date would be?',
      sender: 'user',
      timestamp: '10:35 AM',
      status: 'delivered'
    },
    {
      id: 'msg-7',
      text: 'Based on your location and our current shipping times, you should receive your order by Friday of next week. I\'ll send you the tracking information as soon as it ships.',
      sender: 'agent',
      timestamp: '10:36 AM',
      status: 'delivered'
    },
    {
      id: 'msg-8',
      text: 'Perfect! Thank you so much for your help.',
      sender: 'user',
      timestamp: '10:37 AM',
      status: 'delivered'
    },
    {
      id: 'msg-9',
      text: 'My pleasure! Have a great day, John!',
      sender: 'agent',
      timestamp: '10:38 AM',
      status: 'delivered'
    },
    {
      id: 'msg-10',
      text: 'You too!',
      sender: 'user',
      timestamp: '10:39 AM',
      status: 'delivered'
    },
    {
      id: 'msg-11',
      text: 'I just wanted to follow up - has my order shipped yet?',
      sender: 'user',
      timestamp: '2:15 PM',
      status: 'delivered'
    },
    {
      id: 'msg-12',
      text: 'I need help with my order',
      sender: 'user',
      timestamp: '2:30 PM',
      status: 'delivered'
    }
  ],
  'chat-2': [
    {
      id: 'msg-1',
      text: 'Hello, I have a question about billing',
      sender: 'user',
      timestamp: '10:25 AM',
      status: 'delivered'
    },
    {
      id: 'msg-2',
      text: 'Hi Jane! I\'d be happy to help you with your billing question. What specifically would you like to know?',
      sender: 'agent',
      timestamp: '10:26 AM',
      status: 'delivered'
    },
    {
      id: 'msg-3',
      text: 'I was charged twice for my subscription this month. Can you help me understand why?',
      sender: 'user',
      timestamp: '10:27 AM',
      status: 'delivered'
    }
  ],
  'chat-3': [
    {
      id: 'msg-1',
      text: 'Hi, I\'m having trouble accessing my account',
      sender: 'user',
      timestamp: '9:15 AM',
      status: 'delivered'
    },
    {
      id: 'msg-2',
      text: 'Hello Mike! I can help you with that. What error message are you seeing when you try to log in?',
      sender: 'agent',
      timestamp: '9:16 AM',
      status: 'delivered'
    },
    {
      id: 'msg-3',
      text: 'It says "Invalid credentials" but I\'m sure my password is correct',
      sender: 'user',
      timestamp: '9:17 AM',
      status: 'delivered'
    },
    {
      id: 'msg-4',
      text: 'Let me help you reset your password. I\'ll send you a password reset link to your email.',
      sender: 'agent',
      timestamp: '9:18 AM',
      status: 'delivered'
    },
    {
      id: 'msg-5',
      text: 'Perfect! I received the email and reset my password. I can now log in successfully.',
      sender: 'user',
      timestamp: '9:25 AM',
      status: 'delivered'
    },
    {
      id: 'msg-6',
      text: 'Excellent! I\'m glad that resolved the issue. Is there anything else I can help you with?',
      sender: 'agent',
      timestamp: '9:26 AM',
      status: 'delivered'
    },
    {
      id: 'msg-7',
      text: 'No, that\'s all for now. Thank you for your help!',
      sender: 'user',
      timestamp: '9:27 AM',
      status: 'delivered'
    },
    {
      id: 'msg-8',
      text: 'Thank you for your help!',
      sender: 'user',
      timestamp: '10:15 AM',
      status: 'delivered'
    }
  ],
  'chat-4': [
    {
      id: 'msg-1',
      text: 'Hi, I need to return an item I purchased last week',
      sender: 'user',
      timestamp: '10:20 AM',
      status: 'delivered'
    },
    {
      id: 'msg-2',
      text: 'Hello Alice! I\'d be happy to help you with your return. What\'s the reason for the return?',
      sender: 'agent',
      timestamp: '10:21 AM',
      status: 'delivered'
    },
    {
      id: 'msg-3',
      text: 'The item doesn\'t fit properly and I\'d like to exchange it for a different size',
      sender: 'user',
      timestamp: '10:22 AM',
      status: 'delivered'
    },
    {
      id: 'msg-4',
      text: 'No problem! I can help you with that exchange. Do you have your order number handy?',
      sender: 'agent',
      timestamp: '10:23 AM',
      status: 'delivered'
    },
    {
      id: 'msg-5',
      text: 'Yes, it\'s #67890',
      sender: 'user',
      timestamp: '10:24 AM',
      status: 'delivered'
    },
    {
      id: 'msg-6',
      text: 'Perfect! I can see your order. What size would you like to exchange it for?',
      sender: 'agent',
      timestamp: '10:25 AM',
      status: 'delivered'
    },
    {
      id: 'msg-7',
      text: 'I\'d like to exchange it for a size Large instead of Medium',
      sender: 'user',
      timestamp: '10:26 AM',
      status: 'delivered'
    },
    {
      id: 'msg-8',
      text: 'Great! I\'ve processed your exchange. The new item will ship within 1-2 business days. You\'ll receive a confirmation email shortly.',
      sender: 'agent',
      timestamp: '10:27 AM',
      status: 'delivered'
    },
    {
      id: 'msg-9',
      text: 'What about returning the original item?',
      sender: 'user',
      timestamp: '10:28 AM',
      status: 'delivered'
    },
    {
      id: 'msg-10',
      text: 'I\'ve included a prepaid return label in your confirmation email. Just pack the original item and drop it off at any UPS location.',
      sender: 'agent',
      timestamp: '10:29 AM',
      status: 'delivered'
    },
    {
      id: 'msg-11',
      text: 'Perfect! Thank you so much for your help.',
      sender: 'user',
      timestamp: '10:30 AM',
      status: 'delivered'
    },
    {
      id: 'msg-12',
      text: 'You\'re very welcome! Is there anything else I can help you with today?',
      sender: 'agent',
      timestamp: '10:31 AM',
      status: 'delivered'
    },
    {
      id: 'msg-13',
      text: 'No, that\'s everything. Have a great day!',
      sender: 'user',
      timestamp: '10:32 AM',
      status: 'delivered'
    },
    {
      id: 'msg-14',
      text: 'You too, Alice! Take care!',
      sender: 'agent',
      timestamp: '10:33 AM',
      status: 'delivered'
    },
    {
      id: 'msg-15',
      text: 'Can you help me with the refund process?',
      sender: 'user',
      timestamp: '2:30 PM',
      status: 'delivered'
    }
  ]
};

// Types
export type ChatStatus = 'active' | 'waiting' | 'resolved' | 'closed';
export type ChatPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface ChatSession {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: ChatStatus;
  lastMessage: string;
  lastMessageTime: string;
  messageCount: number;
  startedAt: string;
  agentId: string | null;
  agentName: string | null;
  priority: ChatPriority;
  tags: string[];
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'agent';
  timestamp: string;
  status: 'delivered' | 'sent' | 'failed';
}

