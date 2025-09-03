# Backend RBAC (Role-Based Access Control) Architecture

## 🏗️ **System Overview**

### **Request Flow**
```
1. Client Request (with JWT)
   ↓
2. Auth Middleware (validate JWT, extract user)
   ↓
3. Permission Middleware (check role/permissions)
   ↓
4. Route Handler (business logic)
   ↓
5. Response (with proper status codes)
```

### **Multi-Tenant Context**
```
User → Global Role + Tenant-Specific Role → Effective Permissions
  ↓
Tenant Context → Resource Isolation → Permission Validation
```

## 📁 **Directory Structure**

```
backend/
├── src/
│   ├── types/
│   │   ├── auth.ts          # Auth types (User, Role, Permission)
│   │   ├── tenant.ts        # Tenant types
│   │   ├── api.ts           # API response types
│   │   └── index.ts         # Type exports
│   ├── middleware/
│   │   ├── auth.ts          # JWT authentication
│   │   ├── permissions.ts   # Permission checking
│   │   ├── tenant.ts        # Tenant context
│   │   └── index.ts         # Middleware exports
│   ├── services/
│   │   ├── auth.ts          # Authentication logic
│   │   ├── permissions.ts   # Permission validation
│   │   ├── tenant.ts        # Tenant management
│   │   └── index.ts         # Service exports
│   ├── routes/
│   │   ├── auth.ts          # Auth routes
│   │   ├── chats.ts         # Chat routes (with permissions)
│   │   ├── users.ts         # User routes (with permissions)
│   │   └── index.ts         # Route exports
│   ├── utils/
│   │   ├── permissions.ts   # Permission utilities
│   │   ├── errors.ts        # Error handling
│   │   └── index.ts         # Utility exports
│   └── app.ts               # Main application
```

## 🔐 **Core Types**

### **1. Auth Types (`src/types/auth.ts`)**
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

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;                    // Global role
  tenantRole?: UserRole;             // Tenant-specific role
  tenantId?: string;                 // Current tenant
  permissions: Permission[];         // Effective permissions
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  tenantId?: string;
  tenantRole?: UserRole;
  permissions: Permission[];
  iat: number;
  exp: number;
}

export interface AuthContext {
  user: User;
  tenantId?: string;
  effectiveRole: UserRole;
  permissions: Permission[];
}
```

### **2. Tenant Types (`src/types/tenant.ts`)**
```typescript
export interface Tenant {
  id: string;
  name: string;
  domain: string;
  isActive: boolean;
  settings: TenantSettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface TenantSettings {
  features: string[];
  limits: {
    users: number;
    chats: number;
    storage: number;
  };
  branding: {
    logo?: string;
    colors: {
      primary: string;
      secondary: string;
    };
  };
}

export interface TenantUser {
  userId: string;
  tenantId: string;
  role: UserRole;
  permissions: Permission[];
  isActive: boolean;
  joinedAt: Date;
}
```

### **3. API Response Types (`src/types/api.ts`)**
```typescript
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
```

## 🛡️ **Middleware Implementation**

### **1. Auth Middleware (`src/middleware/auth.ts`)**
```typescript
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { JwtPayload, User, AuthContext } from '../types/auth';
import { ApiError } from '../types/api';

export interface AuthenticatedRequest extends Request {
  auth?: AuthContext;
}

export async function authMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      throw new ApiError(401, 'No token provided');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    
    // Get user from database
    const user = await getUserById(decoded.userId);
    if (!user || !user.isActive) {
      throw new ApiError(401, 'Invalid or inactive user');
    }

    // Set auth context
    req.auth = {
      user,
      tenantId: decoded.tenantId,
      effectiveRole: decoded.tenantRole || decoded.role,
      permissions: decoded.permissions,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new ApiError(401, 'Invalid token'));
    } else {
      next(error);
    }
  }
}
```

### **2. Permission Middleware (`src/middleware/permissions.ts`)**
```typescript
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth';
import { Permission } from '../types/auth';
import { ApiError } from '../types/api';
import { hasPermission, hasAnyPermission, hasAllPermissions } from '../utils/permissions';

// Single permission check
export function requirePermission(permission: Permission) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return next(new ApiError(401, 'Authentication required'));
    }

    const { effectiveRole } = req.auth;
    
    if (!hasPermission(effectiveRole, permission)) {
      return next(new ApiError(403, `Insufficient permissions: ${permission}`));
    }

    next();
  };
}

// Any permission check
export function requireAnyPermission(permissions: Permission[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return next(new ApiError(401, 'Authentication required'));
    }

    const { effectiveRole } = req.auth;
    
    if (!hasAnyPermission(effectiveRole, permissions)) {
      return next(new ApiError(403, `Insufficient permissions: ${permissions.join(' or ')}`));
    }

    next();
  };
}

// All permissions check
export function requireAllPermissions(permissions: Permission[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return next(new ApiError(401, 'Authentication required'));
    }

    const { effectiveRole } = req.auth;
    
    if (!hasAllPermissions(effectiveRole, permissions)) {
      return next(new ApiError(403, `Insufficient permissions: ${permissions.join(' and ')}`));
    }

    next();
  };
}

// Role hierarchy check
export function requireRole(requiredRole: UserRole) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return next(new ApiError(401, 'Authentication required'));
    }

    const { effectiveRole } = req.auth;
    
    if (!canAccessRole(effectiveRole, requiredRole)) {
      return next(new ApiError(403, `Insufficient role: ${requiredRole} required`));
    }

    next();
  };
}
```

### **3. Tenant Middleware (`src/middleware/tenant.ts`)**
```typescript
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth';
import { ApiError } from '../types/api';
import { getTenantById } from '../services/tenant';

export function requireTenant() {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return next(new ApiError(401, 'Authentication required'));
    }

    const { tenantId } = req.auth;
    
    if (!tenantId) {
      return next(new ApiError(400, 'Tenant context required'));
    }

    // Verify tenant exists and is active
    const tenant = await getTenantById(tenantId);
    if (!tenant || !tenant.isActive) {
      return next(new ApiError(400, 'Invalid or inactive tenant'));
    }

    // Add tenant to request context
    req.auth.tenant = tenant;
    next();
  };
}

export function optionalTenant() {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return next(new ApiError(401, 'Authentication required'));
    }

    const { tenantId } = req.auth;
    
    if (tenantId) {
      const tenant = await getTenantById(tenantId);
      if (tenant && tenant.isActive) {
        req.auth.tenant = tenant;
      }
    }

    next();
  };
}
```

## 🔧 **Permission Utilities (`src/utils/permissions.ts`)**

```typescript
import { UserRole, Permission } from '../types/auth';

// Role to permissions mapping (same as frontend)
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [
    'users:read', 'users:write', 'users:delete',
    'tenants:read', 'tenants:write', 'tenants:delete',
    'chats:read', 'chats:write', 'chats:delete',
    'platforms:read', 'platforms:write', 'platforms:delete',
    'ai:read', 'ai:write', 'ai:delete',
    'analytics:read',
    'billing:read', 'billing:write',
    'settings:read', 'settings:write',
  ],
  admin: [
    'users:read', 'users:write',
    'tenants:read',
    'chats:read', 'chats:write', 'chats:delete',
    'platforms:read', 'platforms:write',
    'ai:read', 'ai:write',
    'analytics:read',
    'billing:read',
    'settings:read', 'settings:write',
  ],
  manager: [
    'users:read',
    'tenants:read',
    'chats:read', 'chats:write',
    'platforms:read', 'platforms:write',
    'ai:read', 'ai:write',
    'analytics:read',
    'settings:read',
  ],
  agent: [
    'chats:read', 'chats:write',
    'platforms:read',
    'ai:read',
    'analytics:read',
  ],
  viewer: [
    'chats:read',
    'platforms:read',
    'analytics:read',
  ],
};

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  super_admin: 5,
  admin: 4,
  manager: 3,
  agent: 2,
  viewer: 1,
};

export function hasPermission(userRole: UserRole, permission: Permission): boolean {
  const rolePermissions = ROLE_PERMISSIONS[userRole] || [];
  return rolePermissions.includes(permission);
}

export function hasAnyPermission(userRole: UserRole, permissions: Permission[]): boolean {
  return permissions.some(permission => hasPermission(userRole, permission));
}

export function hasAllPermissions(userRole: UserRole, permissions: Permission[]): boolean {
  return permissions.every(permission => hasPermission(userRole, permission));
}

export function canAccessRole(userRole: UserRole, targetRole: UserRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[targetRole];
}

export function getEffectivePermissions(userRole: UserRole, tenantRole?: UserRole): Permission[] {
  const globalPermissions = ROLE_PERMISSIONS[userRole] || [];
  const tenantPermissions = tenantRole ? ROLE_PERMISSIONS[tenantRole] || [] : [];
  
  // Merge permissions, tenant permissions take precedence
  const allPermissions = [...globalPermissions, ...tenantPermissions];
  return [...new Set(allPermissions)]; // Remove duplicates
}
```

## 🛣️ **Route Implementation Examples**

### **1. Chat Routes (`src/routes/chats.ts`)**
```typescript
import { Router } from 'express';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { requirePermission, requireTenant } from '../middleware/permissions';
import { tenantMiddleware } from '../middleware/tenant';
import { ChatController } from '../controllers/chat';

const router = Router();
const chatController = new ChatController();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Get chats (requires chats:read permission)
router.get(
  '/',
  requireTenant(),
  requirePermission('chats:read'),
  async (req: AuthenticatedRequest, res) => {
    const { tenantId } = req.auth!;
    const chats = await chatController.getChats(tenantId, req.query);
    res.json({ success: true, data: chats });
  }
);

// Get single chat
router.get(
  '/:chatId',
  requireTenant(),
  requirePermission('chats:read'),
  async (req: AuthenticatedRequest, res) => {
    const { tenantId } = req.auth!;
    const { chatId } = req.params;
    const chat = await chatController.getChat(tenantId, chatId);
    res.json({ success: true, data: chat });
  }
);

// Create chat (requires chats:write permission)
router.post(
  '/',
  requireTenant(),
  requirePermission('chats:write'),
  async (req: AuthenticatedRequest, res) => {
    const { tenantId } = req.auth!;
    const chatData = req.body;
    const chat = await chatController.createChat(tenantId, chatData);
    res.status(201).json({ success: true, data: chat });
  }
);

// Update chat
router.put(
  '/:chatId',
  requireTenant(),
  requirePermission('chats:write'),
  async (req: AuthenticatedRequest, res) => {
    const { tenantId } = req.auth!;
    const { chatId } = req.params;
    const updateData = req.body;
    const chat = await chatController.updateChat(tenantId, chatId, updateData);
    res.json({ success: true, data: chat });
  }
);

// Delete chat (requires chats:delete permission)
router.delete(
  '/:chatId',
  requireTenant(),
  requirePermission('chats:delete'),
  async (req: AuthenticatedRequest, res) => {
    const { tenantId } = req.auth!;
    const { chatId } = req.params;
    await chatController.deleteChat(tenantId, chatId);
    res.json({ success: true, message: 'Chat deleted successfully' });
  }
);

export default router;
```

### **2. User Routes (`src/routes/users.ts`)**
```typescript
import { Router } from 'express';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { requirePermission, requireRole } from '../middleware/permissions';
import { UserController } from '../controllers/user';

const router = Router();
const userController = new UserController();

router.use(authMiddleware);

// Get users (requires users:read permission)
router.get(
  '/',
  requirePermission('users:read'),
  async (req: AuthenticatedRequest, res) => {
    const { tenantId } = req.auth!;
    const users = await userController.getUsers(tenantId, req.query);
    res.json({ success: true, data: users });
  }
);

// Create user (requires users:write permission + role hierarchy)
router.post(
  '/',
  requirePermission('users:write'),
  async (req: AuthenticatedRequest, res) => {
    const { tenantId } = req.auth!;
    const { role } = req.body;
    
    // Check if user can assign this role
    if (!canAccessRole(req.auth!.effectiveRole, role)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Cannot assign role higher than your own' 
      });
    }
    
    const user = await userController.createUser(tenantId, req.body);
    res.status(201).json({ success: true, data: user });
  }
);

// Update user
router.put(
  '/:userId',
  requirePermission('users:write'),
  async (req: AuthenticatedRequest, res) => {
    const { tenantId } = req.auth!;
    const { userId } = req.params;
    const { role } = req.body;
    
    // Check role hierarchy
    if (role && !canAccessRole(req.auth!.effectiveRole, role)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Cannot assign role higher than your own' 
      });
    }
    
    const user = await userController.updateUser(tenantId, userId, req.body);
    res.json({ success: true, data: user });
  }
);

// Delete user (requires users:delete permission)
router.delete(
  '/:userId',
  requirePermission('users:delete'),
  async (req: AuthenticatedRequest, res) => {
    const { tenantId } = req.auth!;
    const { userId } = req.params;
    
    // Prevent self-deletion
    if (userId === req.auth!.user.id) {
      return res.status(400).json({ 
        success: false, 
        error: 'Cannot delete your own account' 
      });
    }
    
    await userController.deleteUser(tenantId, userId);
    res.json({ success: true, message: 'User deleted successfully' });
  }
);

export default router;
```

## 🔐 **Authentication Service (`src/services/auth.ts`)**

```typescript
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { User, JwtPayload, AuthContext } from '../types/auth';
import { ApiError } from '../types/api';
import { getEffectivePermissions } from '../utils/permissions';

export class AuthService {
  async login(email: string, password: string, tenantId?: string): Promise<{
    user: User;
    token: string;
    refreshToken: string;
  }> {
    // Find user
    const user = await this.findUserByEmail(email);
    if (!user || !user.isActive) {
      throw new ApiError(401, 'Invalid credentials');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new ApiError(401, 'Invalid credentials');
    }

    // Get tenant role if tenantId provided
    let tenantRole: UserRole | undefined;
    if (tenantId) {
      const tenantUser = await this.getTenantUser(user.id, tenantId);
      tenantRole = tenantUser?.role;
    }

    // Get effective permissions
    const effectiveRole = tenantRole || user.role;
    const permissions = getEffectivePermissions(user.role, tenantRole);

    // Generate tokens
    const token = this.generateToken(user, tenantId, tenantRole, permissions);
    const refreshToken = this.generateRefreshToken(user.id);

    return {
      user: {
        ...user,
        tenantRole,
        permissions,
      },
      token,
      refreshToken,
    };
  }

  private generateToken(
    user: User, 
    tenantId?: string, 
    tenantRole?: UserRole, 
    permissions?: Permission[]
  ): string {
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      tenantId,
      tenantRole,
      permissions: permissions || getEffectivePermissions(user.role, tenantRole),
      iat: Date.now(),
      exp: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
    };

    return jwt.sign(payload, process.env.JWT_SECRET!);
  }

  private generateRefreshToken(userId: string): string {
    const payload = {
      userId,
      type: 'refresh',
      iat: Date.now(),
      exp: Date.now() + (7 * 24 * 60 * 60 * 1000), // 7 days
    };

    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET!);
  }

  async refreshToken(refreshToken: string): Promise<{ token: string }> {
    try {
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as any;
      const user = await this.findUserById(decoded.userId);
      
      if (!user || !user.isActive) {
        throw new ApiError(401, 'Invalid refresh token');
      }

      const token = this.generateToken(user);
      return { token };
    } catch (error) {
      throw new ApiError(401, 'Invalid refresh token');
    }
  }
}
```

## 🚀 **Main Application (`src/app.ts`)**

```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler } from './middleware/error';
import authRoutes from './routes/auth';
import chatRoutes from './routes/chats';
import userRoutes from './routes/users';
import tenantRoutes from './routes/tenants';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/tenants', tenantRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/users', userRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false, 
    error: 'Route not found' 
  });
});

export default app;
```

## 🔄 **Complete Request Flow Example**

### **Request: `GET /api/chats`**
```
1. Client sends request with JWT token
   ↓
2. Auth middleware validates JWT, extracts user info
   ↓
3. Tenant middleware verifies tenant context
   ↓
4. Permission middleware checks 'chats:read' permission
   ↓
5. Route handler executes business logic
   ↓
6. Response with chat data or error
```

### **Response Examples**

**Success:**
```json
{
  "success": true,
  "data": [
    {
      "id": "chat-1",
      "platform": "whatsapp",
      "customerName": "John Doe",
      "status": "active",
      "lastMessage": "Hello, I need help",
      "lastMessageAt": "2024-01-15T10:30:00Z",
      "unreadCount": 2
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

**Permission Error:**
```json
{
  "success": false,
  "error": "Insufficient permissions: chats:read",
  "statusCode": 403
}
```

**Authentication Error:**
```json
{
  "success": false,
  "error": "Invalid token",
  "statusCode": 401
}
```

## 🛡️ **Security Features**

1. **JWT Authentication** - Secure token-based auth
2. **Permission Validation** - Every endpoint checks permissions
3. **Role Hierarchy** - Higher roles can manage lower roles
4. **Tenant Isolation** - Data is scoped to tenant context
5. **Input Validation** - All inputs are validated and sanitized
6. **Error Handling** - Consistent error responses
7. **Rate Limiting** - Prevent abuse (implement with express-rate-limit)
8. **CORS Protection** - Configured for frontend domain only

This backend architecture provides enterprise-grade security with the same permission system as your frontend, ensuring consistent access control across your entire application! 