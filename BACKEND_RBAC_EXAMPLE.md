# Backend RBAC Implementation Example

## 🚀 **Quick Start Implementation**

### **1. Install Dependencies**
```bash
npm install express jsonwebtoken bcrypt cors helmet
npm install --save-dev @types/express @types/jsonwebtoken @types/bcrypt @types/cors
```

### **2. Environment Variables**
```env
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-token-secret
FRONTEND_URL=http://localhost:5177
```

### **3. Core Types (`src/types/auth.ts`)**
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
  role: UserRole;
  tenantRole?: UserRole;
  tenantId?: string;
  permissions: Permission[];
  isActive: boolean;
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

### **4. Permission Utilities (`src/utils/permissions.ts`)**
```typescript
import { UserRole, Permission } from '../types/auth';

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

### **5. Auth Middleware (`src/middleware/auth.ts`)**
```typescript
import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { JwtPayload, User, AuthContext } from '../types/auth';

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
      return res.status(401).json({ 
        success: false, 
        error: 'No token provided' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    
    // In a real app, get user from database
    const user: User = {
      id: decoded.userId,
      email: decoded.email,
      name: 'User Name', // Get from database
      role: decoded.role,
      tenantRole: decoded.tenantRole,
      tenantId: decoded.tenantId,
      permissions: decoded.permissions,
      isActive: true,
    };

    // Set auth context
    req.auth = {
      user,
      tenantId: decoded.tenantId,
      effectiveRole: decoded.tenantRole || decoded.role,
      permissions: decoded.permissions,
    };

    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      error: 'Invalid token' 
    });
  }
}
```

### **6. Permission Middleware (`src/middleware/permissions.ts`)**
```typescript
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth';
import { Permission, UserRole } from '../types/auth';
import { hasPermission, hasAnyPermission, hasAllPermissions, canAccessRole } from '../utils/permissions';

export function requirePermission(permission: Permission) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return res.status(401).json({ 
        success: false, 
        error: 'Authentication required' 
      });
    }

    const { effectiveRole } = req.auth;
    
    if (!hasPermission(effectiveRole, permission)) {
      return res.status(403).json({ 
        success: false, 
        error: `Insufficient permissions: ${permission}` 
      });
    }

    next();
  };
}

export function requireAnyPermission(permissions: Permission[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return res.status(401).json({ 
        success: false, 
        error: 'Authentication required' 
      });
    }

    const { effectiveRole } = req.auth;
    
    if (!hasAnyPermission(effectiveRole, permissions)) {
      return res.status(403).json({ 
        success: false, 
        error: `Insufficient permissions: ${permissions.join(' or ')}` 
      });
    }

    next();
  };
}

export function requireRole(requiredRole: UserRole) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.auth) {
      return res.status(401).json({ 
        success: false, 
        error: 'Authentication required' 
      });
    }

    const { effectiveRole } = req.auth;
    
    if (!canAccessRole(effectiveRole, requiredRole)) {
      return res.status(403).json({ 
        success: false, 
        error: `Insufficient role: ${requiredRole} required` 
      });
    }

    next();
  };
}
```

### **7. Chat Routes (`src/routes/chats.ts`)**
```typescript
import { Router } from 'express';
import { authMiddleware, AuthenticatedRequest } from '../middleware/auth';
import { requirePermission } from '../middleware/permissions';

const router = Router();

// Mock chat data
const mockChats = [
  {
    id: '1',
    platform: 'whatsapp',
    customerName: 'John Smith',
    status: 'active',
    lastMessage: 'Hello, I need help',
    lastMessageAt: '2024-01-15T10:30:00Z',
    unreadCount: 2,
  },
  {
    id: '2',
    platform: 'instagram',
    customerName: 'Jane Doe',
    status: 'pending',
    lastMessage: 'Thanks for the help!',
    lastMessageAt: '2024-01-15T09:45:00Z',
    unreadCount: 0,
  },
];

// Apply auth middleware to all routes
router.use(authMiddleware);

// Get chats (requires chats:read permission)
router.get('/', requirePermission('chats:read'), (req: AuthenticatedRequest, res) => {
  const { tenantId } = req.auth!;
  
  // In a real app, filter by tenantId
  const chats = mockChats.filter(chat => true); // Add tenant filtering
  
  res.json({ 
    success: true, 
    data: chats,
    pagination: {
      page: 1,
      limit: 20,
      total: chats.length,
      totalPages: 1,
    }
  });
});

// Get single chat
router.get('/:chatId', requirePermission('chats:read'), (req: AuthenticatedRequest, res) => {
  const { chatId } = req.params;
  const chat = mockChats.find(c => c.id === chatId);
  
  if (!chat) {
    return res.status(404).json({ 
      success: false, 
      error: 'Chat not found' 
    });
  }
  
  res.json({ success: true, data: chat });
});

// Create chat (requires chats:write permission)
router.post('/', requirePermission('chats:write'), (req: AuthenticatedRequest, res) => {
  const { tenantId } = req.auth!;
  const chatData = req.body;
  
  // In a real app, create chat in database
  const newChat = {
    id: Date.now().toString(),
    ...chatData,
    createdAt: new Date().toISOString(),
  };
  
  res.status(201).json({ success: true, data: newChat });
});

// Update chat
router.put('/:chatId', requirePermission('chats:write'), (req: AuthenticatedRequest, res) => {
  const { chatId } = req.params;
  const updateData = req.body;
  
  const chatIndex = mockChats.findIndex(c => c.id === chatId);
  if (chatIndex === -1) {
    return res.status(404).json({ 
      success: false, 
      error: 'Chat not found' 
    });
  }
  
  // In a real app, update in database
  const updatedChat = { ...mockChats[chatIndex], ...updateData };
  
  res.json({ success: true, data: updatedChat });
});

// Delete chat (requires chats:delete permission)
router.delete('/:chatId', requirePermission('chats:delete'), (req: AuthenticatedRequest, res) => {
  const { chatId } = req.params;
  
  const chatIndex = mockChats.findIndex(c => c.id === chatId);
  if (chatIndex === -1) {
    return res.status(404).json({ 
      success: false, 
      error: 'Chat not found' 
    });
  }
  
  // In a real app, delete from database
  mockChats.splice(chatIndex, 1);
  
  res.json({ 
    success: true, 
    message: 'Chat deleted successfully' 
  });
});

export default router;
```

### **8. Auth Routes (`src/routes/auth.ts`)**
```typescript
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { User, JwtPayload } from '../types/auth';
import { getEffectivePermissions } from '../utils/permissions';

const router = Router();

// Mock user data (replace with database)
const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'admin',
    permissions: ['users:read', 'users:write', 'chats:read', 'chats:write'],
    isActive: true,
  },
  {
    id: '2',
    email: 'agent@example.com',
    name: 'Agent User',
    role: 'agent',
    permissions: ['chats:read', 'chats:write'],
    isActive: true,
  },
];

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { email, password, tenantId } = req.body;
    
    // Find user (replace with database query)
    const user = mockUsers.find(u => u.email === email);
    if (!user || !user.isActive) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid credentials' 
      });
    }
    
    // In a real app, verify password with bcrypt
    // const isValidPassword = await bcrypt.compare(password, user.password);
    const isValidPassword = password === 'password'; // Mock validation
    
    if (!isValidPassword) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid credentials' 
      });
    }
    
    // Get tenant role if tenantId provided
    let tenantRole: string | undefined;
    if (tenantId) {
      // In a real app, get tenant role from database
      tenantRole = 'agent'; // Mock tenant role
    }
    
    // Get effective permissions
    const effectiveRole = tenantRole || user.role;
    const permissions = getEffectivePermissions(user.role as any, tenantRole as any);
    
    // Generate token
    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      role: user.role as any,
      tenantId,
      tenantRole: tenantRole as any,
      permissions,
      iat: Date.now(),
      exp: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
    };
    
    const token = jwt.sign(payload, process.env.JWT_SECRET!);
    
    res.json({
      success: true,
      data: {
        user: {
          ...user,
          tenantRole,
          permissions,
        },
        token,
      },
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Login failed' 
    });
  }
});

// Get current user
router.get('/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ 
      success: false, 
      error: 'No token provided' 
    });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    const user = mockUsers.find(u => u.id === decoded.userId);
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        error: 'User not found' 
      });
    }
    
    res.json({
      success: true,
      data: {
        ...user,
        tenantRole: decoded.tenantRole,
        permissions: decoded.permissions,
      },
    });
  } catch (error) {
    res.status(401).json({ 
      success: false, 
      error: 'Invalid token' 
    });
  }
});

export default router;
```

### **9. Main App (`src/app.ts`)**
```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth';
import chatRoutes from './routes/chats';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5177',
  credentials: true,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString() 
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/chats', chatRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false, 
    error: 'Route not found' 
  });
});

// Error handler
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', error);
  res.status(500).json({ 
    success: false, 
    error: 'Internal server error' 
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
```

## 🧪 **Testing the Implementation**

### **1. Start the Server**
```bash
npm run dev
```

### **2. Test Login**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "password"}'
```

### **3. Test Chat Access**
```bash
# Get the token from login response
TOKEN="your-jwt-token-here"

# Get chats (requires chats:read permission)
curl -X GET http://localhost:3000/api/chats \
  -H "Authorization: Bearer $TOKEN"

# Create chat (requires chats:write permission)
curl -X POST http://localhost:3000/api/chats \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"platform": "whatsapp", "customerName": "Test User"}'
```

## 🔄 **Request Flow Example**

### **Request: `GET /api/chats`**
```
1. Client: GET /api/chats (with JWT token)
   ↓
2. Auth Middleware: Validates JWT, extracts user info
   ↓
3. Permission Middleware: Checks 'chats:read' permission
   ↓
4. Route Handler: Returns chat data
   ↓
5. Response: JSON with chats or error
```

### **Response Examples**

**Success (Admin):**
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "platform": "whatsapp",
      "customerName": "John Smith",
      "status": "active",
      "lastMessage": "Hello, I need help",
      "lastMessageAt": "2024-01-15T10:30:00Z",
      "unreadCount": 2
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

**Permission Error (Viewer trying to write):**
```json
{
  "success": false,
  "error": "Insufficient permissions: chats:write"
}
```

This implementation provides the same permission system as your frontend, ensuring consistent access control across your entire application! 