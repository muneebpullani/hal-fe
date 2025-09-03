# 🏗️ **Architecture Upgrade - Phase 2: Foundation**

## 📋 **Overview**

This document outlines the comprehensive architecture upgrade for the React Router v7 SaaS application, implementing a scalable, multi-tenant system with role-based access control (RBAC), React Query integration, modular types, and organized endpoints.

## 🎯 **Key Features Implemented**

### **1. Role-Based Access Control (RBAC)**
- **5 Role Levels**: Super Admin, Admin, Manager, Agent, Viewer
- **Granular Permissions**: 20+ specific permissions across all features
- **Tenant-Specific Roles**: Users can have different roles per tenant
- **Permission Components**: `RequirePermission`, `RequireAnyPermission`, `RequireAllPermissions`
- **Role Hierarchy**: Higher roles inherit permissions from lower roles

### **2. Multi-Tenant Foundation**
- **Tenant Context**: Global tenant state management
- **Tenant Switching**: Seamless switching between tenants
- **Tenant-Aware API**: Automatic tenant headers in requests
- **Tenant-Specific Data**: Isolated data per tenant

### **3. React Query Integration**
- **Global Query Provider**: Centralized data management
- **DevTools**: Development debugging tools
- **Optimistic Updates**: Immediate UI feedback
- **Background Refetching**: Automatic data synchronization

### **4. Type-Safe API Layer**
- **Axios Client**: Interceptors for auth and tenant headers
- **Modular Endpoints**: Organized by domain/feature
- **Error Handling**: Comprehensive error management
- **Mock Data**: Development-friendly mock responses

### **5. Modular Component Architecture**
- **Domain-Driven Structure**: Organized by business domains
- **Reusable Components**: Shared UI components
- **Feature-Based Organization**: Logical feature grouping
- **Type Safety**: Full TypeScript integration

### **6. Centralized Types System**
- **Modular Type Organization**: Types organized by domain
- **Single Source of Truth**: All types in one location
- **Type Re-exports**: Easy imports from centralized index
- **Domain-Specific Types**: Auth, Tenant, API, Common types

## 🏛️ **Directory Structure**

```
app/
├── types/                          # 🆕 Centralized types
│   ├── index.ts                    # Type re-exports
│   ├── auth.ts                     # Authentication types
│   ├── roles.ts                    # RBAC types & utilities
│   ├── tenant.ts                   # Tenant types
│   ├── api.ts                      # API response types
│   └── common.ts                   # Common/shared types
├── components/
│   ├── auth/                       # Authentication & RBAC components
│   │   ├── RequirePermission.tsx
│   │   ├── RequireAnyPermission.tsx
│   │   ├── RequireAllPermissions.tsx
│   │   ├── RoleBasedNavigation.tsx
│   │   └── RoleBadge.tsx
│   ├── LoadingSpinner.tsx
│   └── ProtectedRoute.tsx
├── contexts/
│   ├── app/
│   │   └── QueryProvider.tsx       # React Query provider
│   ├── AuthContext.tsx             # Authentication state
│   └── tenant/
│       └── TenantProvider.tsx      # Multi-tenant state
├── hooks/
│   ├── api/
│   │   └── useApi.ts              # Base API hooks
│   └── chat/
│       └── useChats.ts            # Chat-specific hooks
├── lib/
│   ├── api/
│   │   ├── client.ts              # Axios client with interceptors
│   │   └── endpoints/             # 🆕 Modular endpoints
│   │       ├── index.ts           # Endpoint re-exports
│   │       ├── auth.ts            # Authentication endpoints
│   │       ├── tenants.ts         # Tenant endpoints
│   │       ├── chats.ts           # Chat endpoints
│   │       ├── platforms.ts       # Platform endpoints
│   │       ├── ai.ts              # AI endpoints
│   │       ├── users.ts           # User endpoints
│   │       └── analytics.ts       # Analytics endpoints
│   ├── auth/
│   │   └── auth.ts                # Auth utilities
│   └── config/
│       └── env.ts                 # Environment configuration
├── routes/
│   ├── dashboard.tsx              # Role-based dashboard
│   └── login.tsx
└── root.tsx                       # App root with providers
```

## 🔐 **Role-Based Access Control System**

### **Role Hierarchy**
```
Super Admin (5) > Admin (4) > Manager (3) > Agent (2) > Viewer (1)
```

### **Permission Categories**
- **Users**: Read, Write, Delete
- **Tenants**: Read, Write, Delete
- **Chats**: Read, Write, Delete
- **Platforms**: Read, Write, Delete
- **AI**: Read, Write, Delete
- **Analytics**: Read
- **Billing**: Read, Write
- **Settings**: Read, Write

### **Role Permissions Matrix**

| Permission | Super Admin | Admin | Manager | Agent | Viewer |
|------------|-------------|-------|---------|-------|--------|
| users:read | ✅ | ✅ | ✅ | ❌ | ❌ |
| users:write | ✅ | ✅ | ❌ | ❌ | ❌ |
| users:delete | ✅ | ❌ | ❌ | ❌ | ❌ |
| tenants:read | ✅ | ✅ | ✅ | ❌ | ❌ |
| tenants:write | ✅ | ❌ | ❌ | ❌ | ❌ |
| tenants:delete | ✅ | ❌ | ❌ | ❌ | ❌ |
| chats:read | ✅ | ✅ | ✅ | ✅ | ✅ |
| chats:write | ✅ | ✅ | ✅ | ✅ | ❌ |
| chats:delete | ✅ | ✅ | ❌ | ❌ | ❌ |
| platforms:read | ✅ | ✅ | ✅ | ✅ | ✅ |
| platforms:write | ✅ | ✅ | ✅ | ❌ | ❌ |
| platforms:delete | ✅ | ❌ | ❌ | ❌ | ❌ |
| ai:read | ✅ | ✅ | ✅ | ✅ | ❌ |
| ai:write | ✅ | ✅ | ✅ | ❌ | ❌ |
| ai:delete | ✅ | ❌ | ❌ | ❌ | ❌ |
| analytics:read | ✅ | ✅ | ✅ | ✅ | ✅ |
| billing:read | ✅ | ✅ | ❌ | ❌ | ❌ |
| billing:write | ✅ | ❌ | ❌ | ❌ | ❌ |
| settings:read | ✅ | ✅ | ✅ | ❌ | ❌ |
| settings:write | ✅ | ✅ | ❌ | ❌ | ❌ |

### **Usage Examples**

```tsx
// Single permission check
<RequirePermission permission="users:write">
  <UserManagementPanel />
</RequirePermission>

// Multiple permissions (any)
<RequireAnyPermission permissions={['chats:read', 'chats:write']}>
  <ChatInterface />
</RequireAnyPermission>

// Multiple permissions (all)
<RequireAllPermissions permissions={['users:read', 'users:write']}>
  <UserEditor />
</RequireAllPermissions>
```

## 🔧 **API Layer**

### **Client Features**
- **Automatic Auth Headers**: JWT token injection
- **Tenant Headers**: X-Tenant-ID injection
- **Error Interceptors**: Global error handling
- **Request/Response Logging**: Development debugging
- **Mock Data**: Development-friendly responses

### **Modular Endpoints Structure**

#### **Authentication Endpoints**
```typescript
export const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  ME: '/auth/me',
  REFRESH: '/auth/refresh',
  REGISTER: '/auth/register',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  VERIFY_EMAIL: '/auth/verify-email',
  CHANGE_PASSWORD: '/auth/change-password',
} as const;
```

#### **Tenant Endpoints**
```typescript
export const TENANT_ENDPOINTS = {
  LIST: '/tenants',
  DETAIL: (id: string) => `/tenants/${id}`,
  CREATE: '/tenants',
  UPDATE: (id: string) => `/tenants/${id}`,
  DELETE: (id: string) => `/tenants/${id}`,
  SETTINGS: (id: string) => `/tenants/${id}/settings`,
  SUBSCRIPTION: (id: string) => `/tenants/${id}/subscription`,
  USERS: (id: string) => `/tenants/${id}/users`,
  STATS: (id: string) => `/tenants/${id}/stats`,
} as const;
```

#### **Chat Endpoints**
```typescript
export const CHAT_ENDPOINTS = {
  LIST: (tenantId: string) => `/tenants/${tenantId}/chats`,
  DETAIL: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}`,
  CREATE: (tenantId: string) => `/tenants/${tenantId}/chats`,
  UPDATE: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}`,
  DELETE: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}`,
  MESSAGES: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}/messages`,
  SEND_MESSAGE: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}/messages`,
  MARK_READ: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}/read`,
  ASSIGN: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}/assign`,
  CLOSE: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}/close`,
  REOPEN: (tenantId: string, chatId: string) => `/tenants/${tenantId}/chats/${chatId}/reopen`,
  STATS: (tenantId: string) => `/tenants/${tenantId}/chats/stats`,
} as const;
```

#### **AI Endpoints**
```typescript
export const AI_ENDPOINTS = {
  AGENTS: {
    LIST: (tenantId: string) => `/tenants/${tenantId}/ai/agents`,
    DETAIL: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}`,
    CREATE: (tenantId: string) => `/tenants/${tenantId}/ai/agents`,
    UPDATE: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}`,
    DELETE: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}`,
    ACTIVATE: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}/activate`,
    DEACTIVATE: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}/deactivate`,
    TRAIN: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}/train`,
    TEST: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}/test`,
    CONVERSATIONS: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}/conversations`,
    STATS: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}/stats`,
  },
  MODELS: {
    LIST: (tenantId: string) => `/tenants/${tenantId}/ai/models`,
    DETAIL: (tenantId: string, modelId: string) => `/tenants/${tenantId}/ai/models/${modelId}`,
    CREATE: (tenantId: string) => `/tenants/${tenantId}/ai/models`,
    UPDATE: (tenantId: string, modelId: string) => `/tenants/${tenantId}/ai/models/${modelId}`,
    DELETE: (tenantId: string, modelId: string) => `/tenants/${tenantId}/ai/models/${modelId}`,
  },
  PROMPTS: {
    LIST: (tenantId: string) => `/tenants/${tenantId}/ai/prompts`,
    DETAIL: (tenantId: string, promptId: string) => `/tenants/${tenantId}/ai/prompts/${promptId}`,
    CREATE: (tenantId: string) => `/tenants/${tenantId}/ai/prompts`,
    UPDATE: (tenantId: string, promptId: string) => `/tenants/${tenantId}/ai/prompts/${promptId}`,
    DELETE: (tenantId: string, promptId: string) => `/tenants/${tenantId}/ai/prompts/${promptId}`,
  },
  ANALYTICS: {
    USAGE: (tenantId: string) => `/tenants/${tenantId}/ai/analytics/usage`,
    PERFORMANCE: (tenantId: string) => `/tenants/${tenantId}/ai/analytics/performance`,
    COSTS: (tenantId: string) => `/tenants/${tenantId}/ai/analytics/costs`,
  },
} as const;
```

## 📝 **Types System**

### **Centralized Type Organization**

#### **Auth Types** (`types/auth.ts`)
```typescript
export interface User {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  tenantId?: string;
  tenantRole?: UserRole;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export class AuthError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'AuthError';
  }
}
```

#### **Role Types** (`types/roles.ts`)
```typescript
export type UserRole = 'super_admin' | 'admin' | 'manager' | 'agent' | 'viewer';

export type Permission = 
  | 'users:read' | 'users:write' | 'users:delete'
  | 'tenants:read' | 'tenants:write' | 'tenants:delete'
  | 'chats:read' | 'chats:write' | 'chats:delete'
  | 'platforms:read' | 'platforms:write' | 'platforms:delete'
  | 'ai:read' | 'ai:write' | 'ai:delete'
  | 'analytics:read'
  | 'billing:read' | 'billing:write'
  | 'settings:read' | 'settings:write';

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]>;
export const ROLE_HIERARCHY: Record<UserRole, number>;

// Utility functions
export function hasPermission(userRole: UserRole, permission: Permission): boolean;
export function hasAnyPermission(userRole: UserRole, permissions: Permission[]): boolean;
export function hasAllPermissions(userRole: UserRole, permissions: Permission[]): boolean;
export function canAccessRole(userRole: UserRole, targetRole: UserRole): boolean;
export function getRoleDisplayName(role: UserRole): string;
export function getRoleDescription(role: UserRole): string;
```

#### **Tenant Types** (`types/tenant.ts`)
```typescript
export interface Tenant {
  id: string;
  name: string;
  slug: string;
  domain: string;
  settings: TenantSettings;
  subscription: TenantSubscription;
  createdAt: string;
  updatedAt: string;
}

export interface TenantSettings {
  timezone: string;
  language: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  branding: {
    primaryColor: string;
    secondaryColor: string;
    companyName: string;
  };
  features: {
    aiAgents: boolean;
    analytics: boolean;
    multiPlatform: boolean;
    customIntegrations: boolean;
  };
}

export interface TenantSubscription {
  plan: 'starter' | 'professional' | 'enterprise';
  status: 'active' | 'inactive' | 'cancelled' | 'past_due';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}
```

#### **API Types** (`types/api.ts`)
```typescript
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  status: number;
  code?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiRequestConfig {
  params?: Record<string, any>;
  headers?: Record<string, string>;
  timeout?: number;
}
```

#### **Common Types** (`types/common.ts`)
```typescript
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'select' | 'textarea' | 'checkbox' | 'radio';
  required?: boolean;
  placeholder?: string;
  options?: SelectOption[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
}

export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FilterParams {
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  [key: string]: any;
}
```

### **Type Usage Examples**

```typescript
// Import from centralized types
import type { User, Tenant, ApiResponse } from '../types';
import { hasPermission, getRoleDisplayName } from '../types/roles';

// Use in components
const user: User = { /* ... */ };
const hasAccess = hasPermission(user.role, 'users:write');

// Use in API calls
const response: ApiResponse<Tenant[]> = await apiClient.get('/tenants');
```

## 🎨 **UI Components**

### **Role-Based Navigation**
- **Dynamic Menu Items**: Based on user permissions
- **Role Display**: Visual role indicators
- **Tenant Switching**: Dropdown for tenant selection
- **Permission Guards**: Hidden menu items for unauthorized users

### **Dashboard Features**
- **Role Information**: Display current role and description
- **Permission-Based Sections**: Show/hide content based on permissions
- **Tenant Information**: Current tenant details
- **Quick Actions**: Role-appropriate action buttons

## 🚀 **Getting Started**

### **Environment Variables**
```bash
# API Configuration
VITE_API_BASE_URL=http://localhost:3000/api

# Development Settings
VITE_DEV_MODE=true
VITE_MOCK_API=true
```

### **Development Commands**
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Type checking
npm run typecheck
```

## 📊 **Benefits**

### **Scalability**
- **Modular Architecture**: Easy to extend and maintain
- **Multi-Tenant Support**: Isolated data and configurations
- **Role-Based Access**: Granular permission control
- **Type Safety**: Reduced runtime errors
- **Organized Endpoints**: Clear API structure

### **Developer Experience**
- **React Query DevTools**: Real-time data debugging
- **TypeScript Integration**: Full type safety
- **Hot Reload**: Fast development iteration
- **Mock Data**: Backend-independent development
- **Centralized Types**: Single source of truth

### **User Experience**
- **Role-Aware UI**: Personalized interface based on permissions
- **Tenant Switching**: Seamless multi-tenant experience
- **Loading States**: Smooth user interactions
- **Error Handling**: User-friendly error messages

## 🔄 **Next Steps (Phase 3)**

### **Feature Development**
- **Chat Management**: Real-time chat interface
- **Platform Integration**: WhatsApp, Instagram, etc.
- **AI Agent Management**: Create and configure AI agents
- **Analytics Dashboard**: Performance metrics and insights

### **Advanced Features**
- **Real-time Updates**: WebSocket integration
- **File Upload**: Media handling
- **Advanced Analytics**: Custom reporting
- **Integration APIs**: Third-party platform connections

## 🛠️ **Technical Stack**

- **Framework**: React Router v7
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Query + Context API
- **HTTP Client**: Axios
- **Build Tool**: Vite
- **Package Manager**: npm

---

**Status**: ✅ **Phase 2 Complete** - Foundation architecture implemented with RBAC, multi-tenancy, React Query integration, and modular types/endpoints.

**Next**: 🚀 **Phase 3** - Feature development and advanced functionality. 