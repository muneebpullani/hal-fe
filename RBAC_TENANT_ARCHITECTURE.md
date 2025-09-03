# 🏗️ **RBAC & Multi-Tenant Architecture Documentation**

## 📋 **Table of Contents**

1. [System Overview](#system-overview)
2. [Role-Based Access Control (RBAC)](#role-based-access-control-rbac)
3. [Multi-Tenant Architecture](#multi-tenant-architecture)
4. [User Management & Platform Access](#user-management--platform-access)
5. [Real-World Scenarios](#real-world-scenarios)
6. [Security & Tenant Isolation](#security--tenant-isolation)
7. [Implementation Examples](#implementation-examples)
8. [Best Practices](#best-practices)

---

## 🎯 **System Overview**

### **Architecture Principles**

Our SaaS application implements a **multi-tenant architecture** with **role-based access control (RBAC)** that provides:

- **Tenant Isolation**: Complete data separation between companies
- **Role Hierarchy**: 5 distinct role levels with permission inheritance
- **Flexible Access**: Users can have different roles per tenant
- **Security**: Multiple layers of access control and validation
- **Scalability**: Supports thousands of tenants and users

### **Core Components**

```
Frontend (React) ←→ Backend (Node.js/Express) ←→ Database (PostgreSQL)
     ↓                    ↓                        ↓
RBAC Components    Auth Middleware         Tenant-Scoped Queries
Tenant Context     Permission Validation   Role Management
Permission Checks  JWT Validation          User Isolation
```

---

## 🔐 **Role-Based Access Control (RBAC)**

### **Role Hierarchy**

```
Super Admin (5) > Admin (4) > Manager (3) > Agent (2) > Viewer (1)
```

### **Role Definitions**

| Role | Level | Description | Use Case |
|------|-------|-------------|----------|
| **Super Admin** | 5 | Full system access across all tenants | Platform employees, system administrators |
| **Admin** | 4 | Full access within assigned tenant | Company administrators, department heads |
| **Manager** | 3 | Manage teams and moderate content | Team leads, supervisors |
| **Agent** | 2 | Handle customer interactions | Customer support, sales reps |
| **Viewer** | 1 | Read-only access to assigned areas | Analysts, observers |

### **Permission Matrix**

| Permission | Super Admin | Admin | Manager | Agent | Viewer |
|------------|-------------|-------|---------|-------|--------|
| `users:read` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `users:write` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `users:delete` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `tenants:read` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `tenants:write` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `tenants:delete` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `chats:read` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `chats:write` | ✅ | ✅ | ✅ | ✅ | ❌ |
| `chats:delete` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `platforms:read` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `platforms:write` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `platforms:delete` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `ai:read` | ✅ | ✅ | ✅ | ✅ | ❌ |
| `ai:write` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `ai:delete` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `analytics:read` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `billing:read` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `billing:write` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `settings:read` | ✅ | ✅ | ✅ | ❌ | ❌ |
| `settings:write` | ✅ | ✅ | ❌ | ❌ | ❌ |

### **Permission Categories**

#### **User Management**
- `users:read` - View team members and user profiles
- `users:write` - Create, edit, and manage user accounts
- `users:delete` - Remove users from the system

#### **Tenant Management**
- `tenants:read` - View tenant information and settings
- `tenants:write` - Modify tenant configuration
- `tenants:delete` - Delete entire tenant (super admin only)

#### **Communication**
- `chats:read` - View customer conversations
- `chats:write` - Respond to customers and manage chats
- `chats:delete` - Remove chat history

#### **Platform Integration**
- `platforms:read` - View connected platforms (WhatsApp, Instagram, etc.)
- `platforms:write` - Configure and manage platform connections
- `platforms:delete` - Remove platform integrations

#### **AI Features**
- `ai:read` - View AI-generated responses and suggestions
- `ai:write` - Configure AI settings and training
- `ai:delete` - Remove AI configurations

#### **Analytics & Reporting**
- `analytics:read` - View performance metrics and reports

#### **Billing & Finance**
- `billing:read` - View billing information and invoices
- `billing:write` - Manage billing settings and payments

#### **System Settings**
- `settings:read` - View system configuration
- `settings:write` - Modify system settings

---

## 🏢 **Multi-Tenant Architecture**

### **Tenant Isolation Model**

Each tenant (company) has complete data isolation:

```typescript
interface Tenant {
  id: string;           // Unique tenant identifier
  name: string;         // Company name
  domain: string;       // Company domain
  settings: TenantSettings;
  subscription: TenantSubscription;
  createdAt: string;
  updatedAt: string;
}
```

### **Data Isolation Strategy**

#### **Database Level**
```sql
-- All tables include tenant_id for isolation
CREATE TABLE chats (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  customer_name VARCHAR(255),
  platform VARCHAR(50),
  status VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Index for efficient tenant filtering
CREATE INDEX idx_chats_tenant_id ON chats(tenant_id);
```

#### **API Level**
```typescript
// Every API request is automatically scoped to tenant
router.get('/chats', requireTenant(), (req, res) => {
  const { tenantId } = req.auth!;
  
  // Database query automatically filters by tenant
  const chats = await db.chats.findMany({
    where: { tenantId },  // ← Tenant isolation
    include: { customer: true, agent: true }
  });
  
  res.json({ success: true, data: chats });
});
```

#### **Frontend Level**
```typescript
// API client automatically includes tenant context
class ApiClient {
  private setupInterceptors() {
    this.client.interceptors.request.use((config) => {
      const tenantId = this.getTenantId();
      if (tenantId) {
        config.headers['X-Tenant-ID'] = tenantId;
      }
      return config;
    });
  }
}
```

### **Tenant Context Management**

#### **JWT Token Structure**
```typescript
interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;           // Global role
  tenantId?: string;        // Current tenant context
  tenantRole?: UserRole;    // Role within current tenant
  permissions: Permission[];
  iat: number;
  exp: number;
}
```

#### **Permission Resolution**
```typescript
// Effective role is determined by tenant context
const effectiveRole = user.tenantRole || user.role;
const hasAccess = hasPermission(effectiveRole, permission);
```

---

## 👥 **User Management & Platform Access**

### **User Types**

#### **1. Platform Users (SaaS Company Employees)**
```typescript
const platformUsers = [
  {
    id: "platform-support-1",
    email: "support@platform.com",
    globalRole: "super_admin",       // Platform-wide access
    tenantId: null,                  // No specific tenant
    tenantRole: null,                // No tenant role needed
    department: "Customer Support",
    canAccessAllTenants: true
  },
  {
    id: "platform-sales-1",
    email: "sales@platform.com", 
    globalRole: "admin",             // Elevated platform access
    tenantId: null,
    tenantRole: null,
    department: "Sales",
    canAccessProspectData: true
  }
];
```

#### **2. Client Users (Company Employees)**
```typescript
const clientUsers = [
  {
    id: "client-acme-1",
    email: "sarah@acme.com",
    globalRole: "viewer",            // Basic platform access
    tenantId: "tenant-acme-2024",
    tenantRole: "admin",             // Admin within Acme
    company: "Acme Corporation"
  },
  {
    id: "client-beta-1",
    email: "john@beta.com",
    globalRole: "viewer",            // Basic platform access
    tenantId: "tenant-beta-2024", 
    tenantRole: "manager",           // Manager within Beta
    company: "Beta Corporation"
  }
];
```

#### **3. Multi-Tenant Users (Consultants/Partners)**
```typescript
const multiTenantUsers = [
  {
    id: "consultant-1",
    email: "consultant@firm.com",
    globalRole: "admin",             // Elevated platform access
    tenantRoles: {
      "tenant-acme": "manager",      // Manager at Acme
      "tenant-beta": "viewer",       // Viewer at Beta
      "tenant-gamma": "admin"        // Admin at Gamma
    },
    company: "Consulting Firm"
  }
];
```

### **Platform Access Control**

#### **Who Sets Platform Access?**

**Platform access is controlled by the SaaS company:**

1. **Automatic Assignment**: New users get default "viewer" role
2. **Platform Administrators**: Can modify global roles through admin dashboard
3. **Risk-Based Review**: Suspicious activity triggers manual review
4. **Enterprise Customers**: Large contracts may require manual approval

#### **Signup Flow (Modern Approach)**

```typescript
const modernSignupFlow = {
  // 1. User signs up
  signup: {
    email: "sarah.johnson@acme.com",
    password: "securePassword123",
    company: "Acme Corporation"
  },

  // 2. Platform automatically processes
  autoProcessing: {
    // Check if company exists
    existingTenant = await findTenantByDomain("acme.com");
    
    if (existingTenant) {
      // Add to existing company
      await addUserToTenant(userId, existingTenant.id, "viewer");
    } else {
      // Create new company
      const newTenant = await createTenant({
        name: "Acme Corporation",
        domain: "acme.com"
      });
      
      // First user becomes admin
      await addUserToTenant(userId, newTenant.id, "admin");
    }
    
    // Set global role automatically
    await setUserGlobalRole(userId, "viewer");
    
    // Activate account immediately
    await activateUser(userId);
  },

  // 3. User can start using platform immediately
  immediateAccess: true,
  manualReview: false  // 99% of signups are automated
};
```

#### **When Manual Review IS Needed**

```typescript
const manualReviewScenarios = {
  enterpriseCustomers: {
    company: "Fortune 500 Company",
    contractValue: "$100,000+",
    reviewRequired: true,
    reason: "High-value contract needs approval"
  },
  
  complianceRequirements: {
    industry: "Healthcare",
    compliance: "HIPAA",
    reviewRequired: true,
    reason: "Data protection requirements"
  },
  
  suspiciousActivity: {
    email: "test@test.com",
    company: "Test Company",
    flags: ["Disposable email", "Generic company name"],
    reviewRequired: true,
    reason: "Suspicious activity detected"
  },
  
  customRequirements: {
    requirement: "Custom API integrations",
    reviewRequired: true,
    reason: "Technical assessment needed"
  }
};
```

---

## 🌍 **Real-World Scenarios**

### **Scenario 1: Sarah Johnson (Acme Corporation)**

#### **User Profile**
```typescript
const sarahJohnson: User = {
  id: "user-sarah-123",
  email: "sarah.johnson@acme.com",
  name: "Sarah Johnson",
  role: "viewer",                    // Global role (base permissions)
  tenantId: "tenant-acme-2024",      // Acme's tenant
  tenantRole: "manager",             // Her role within Acme
  isActive: true,
  lastLoginAt: "2024-01-15T10:30:00Z",
  createdAt: "2023-06-01T00:00:00Z",
  updatedAt: "2024-01-15T10:30:00Z",
};
```

#### **Daily Workflow**
```typescript
// 1. Morning Login
const loginResponse = await loginUser({
  email: "sarah.johnson@acme.com",
  password: "securePassword123",
  tenantId: "tenant-acme-2024"
});

// 2. JWT Token Context
const sarahToken = {
  userId: "user-sarah-123",
  email: "sarah.johnson@acme.com",
  role: "viewer",                    // Global base role
  tenantId: "tenant-acme-2024",      // Acme tenant only
  tenantRole: "manager",             // Manager in Acme
  permissions: [
    'users:read',
    'tenants:read', 
    'chats:read', 'chats:write',
    'platforms:read', 'platforms:write',
    'ai:read', 'ai:write',
    'analytics:read',
    'settings:read'
  ]
};

// 3. Dashboard Access
const dashboard = {
  tenantName: "Acme Corporation",
  tenantId: "tenant-acme-2024",
  userRole: "Manager",
  availableFeatures: [
    "Chat Management",
    "Team Management", 
    "Analytics",
    "Platform Settings"
  ]
};

// 4. Managing Customer Chats
const acmeChats = [
  {
    id: "chat-acme-001",
    customerName: "John Smith",
    company: "Acme Corp",
    platform: "WhatsApp",
    status: "active",
    lastMessage: "I need help with my order #12345",
    assignedAgent: "mike.agent@acme.com"
  }
  // ← Only Acme's customer chats, no other companies
];

// 5. Team Management
const acmeTeam = [
  {
    id: "user-mike-456",
    email: "mike.agent@acme.com",
    name: "Mike Rodriguez",
    role: "agent",
    tenantRole: "agent",
    isActive: true
  }
  // ← Only Acme's team members, no other companies
];
```

#### **What Sarah CAN Do**
```typescript
// Manager permissions within Acme
const sarahPermissions = {
  canViewTeam: true,           // users:read
  canManageChats: true,        // chats:write
  canConfigurePlatforms: true, // platforms:write
  canViewAnalytics: true,      // analytics:read
  canUseAI: true,              // ai:write
  canViewSettings: true        // settings:read
};
```

#### **What Sarah CANNOT Do**
```typescript
// Restricted actions
const sarahRestrictions = {
  cannotDeleteUsers: true,     // users:delete
  cannotManageBilling: true,   // billing:read
  cannotAccessOtherTenants: true, // Tenant isolation
  cannotUseGlobalAdmin: true   // Global role restrictions
};
```

### **Scenario 2: Multi-Tenant Consultant**

#### **User Profile**
```typescript
const consultant: User = {
  id: "consultant-1",
  email: "consultant@firm.com",
  name: "Alex Consultant",
  role: "admin",                // Elevated global role
  tenantRoles: {
    "tenant-acme": "manager",   // Manager at Acme
    "tenant-beta": "viewer",    // Viewer at Beta
    "tenant-gamma": "admin"     // Admin at Gamma
  }
};
```

#### **Cross-Tenant Work**
```typescript
// Can work with multiple clients
const consultantWork = {
  acmeCorp: {
    tenantId: "tenant-acme",
    role: "manager",
    canDo: ["Manage chats", "View analytics", "Configure platforms"]
  },
  
  betaCorp: {
    tenantId: "tenant-beta", 
    role: "viewer",
    canDo: ["View chats", "View analytics"]
  },
  
  gammaCorp: {
    tenantId: "tenant-gamma",
    role: "admin", 
    canDo: ["Full admin access", "Manage users", "Billing access"]
  }
};
```

### **Scenario 3: Platform Employee**

#### **User Profile**
```typescript
const platformEmployee: User = {
  id: "platform-support-1",
  email: "support@platform.com",
  name: "Support Agent",
  role: "super_admin",          // Global platform access
  tenantId: null,               // No specific tenant
  tenantRole: null,             // No tenant role needed
  department: "Customer Support"
};
```

#### **Platform-Wide Access**
```typescript
// Can access all tenants for support
const platformAccess = {
  canAccessAllTenants: true,
  canViewAllData: true,
  canManagePlatform: true,
  canHandleSupport: true,
  canAccessSystemLogs: true
};
```

---

## 🛡️ **Security & Tenant Isolation**

### **Multiple Security Layers**

#### **Layer 1: JWT Token Security**
```typescript
// JWT payload is tenant-specific and signed
interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;           // Global role
  tenantId: string;         // ← CURRENT TENANT ONLY
  tenantRole?: UserRole;    // ← Role in CURRENT tenant only
  permissions: Permission[];
  iat: number;
  exp: number;
}

// Token signature prevents tampering
const token = jwt.sign(payload, JWT_SECRET);
// Any modification breaks signature verification
```

#### **Layer 2: Backend Middleware**
```typescript
// Tenant middleware enforces context
export function requireTenant() {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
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
```

#### **Layer 3: Database Queries**
```typescript
// Every query is automatically scoped to tenant
router.get('/chats', requireTenant(), requirePermission('chats:read'), 
  async (req: AuthenticatedRequest, res) => {
    const { tenantId } = req.auth!;  // ← From JWT token
    
    // Database query automatically filters by tenant
    const chats = await db.chats.findMany({
      where: { tenantId },  // ← Tenant isolation
      include: { customer: true, agent: true }
    });
    
    res.json({ success: true, data: chats });
  }
);
```

### **Attack Prevention Scenarios**

#### **Scenario 1: Cross-Tenant Access Attempt**
```typescript
// User tries to access different tenant
const maliciousRequest = {
  url: "/api/chats",
  headers: {
    Authorization: `Bearer ${userToken}`,
    "X-Tenant-ID": "tenant-competitor-xyz"  // ← Different tenant!
  }
};

// Result: 403 Forbidden - "Tenant context mismatch"
```

#### **Scenario 2: JWT Token Tampering**
```typescript
// User tries to modify tenantId in JWT
const tamperedToken = {
  userId: "user-123",
  tenantId: "tenant-xyz",        // ← Tampered!
  role: "admin",
  // ...
};

// Result: 401 Unauthorized - "Invalid token signature"
```

#### **Scenario 3: Global Role Exploitation**
```typescript
// User has admin role but limited tenant access
const user = {
  role: "admin",              // ← Global admin role
  tenantId: "tenant-abc",     // ← But only in tenant-abc
  tenantRole: "viewer",       // ← Restricted in tenant
};

// User tries to access global tenant management
const request = {
  url: "/api/tenants",        // ← Global endpoint
  headers: { Authorization: `Bearer ${token}` }
};

// Result: 400 Bad Request - "Tenant context required"
```

### **Database Security**

#### **Tenant-Scoped Queries**
```sql
-- Every query includes tenant filter
SELECT * FROM chats 
WHERE tenant_id = ? AND user_id = ?;

SELECT * FROM users 
WHERE tenant_id = ? AND role = ?;

-- No way to access other tenants' data
```

#### **Database Constraints**
```sql
-- Foreign key constraints ensure data isolation
ALTER TABLE chats ADD CONSTRAINT fk_chat_tenant 
FOREIGN KEY (tenant_id) REFERENCES tenants(id);

-- Indexes for efficient tenant filtering
CREATE INDEX idx_chats_tenant_id ON chats(tenant_id);
CREATE INDEX idx_users_tenant_id ON users(tenant_id);
```

---

## 💻 **Implementation Examples**

### **Frontend Implementation**

#### **Permission Components**
```typescript
// RequirePermission.tsx
export function RequirePermission({ children, permission, fallback }: RequirePermissionProps) {
  const { user } = useAuth();
  
  if (!user) {
    return fallback || null;
  }

  const effectiveRole = user.tenantRole || user.role;
  const hasAccess = hasPermission(effectiveRole, permission);

  if (!hasAccess) {
    return fallback || null;
  }

  return <>{children}</>;
}

// Usage examples
<RequirePermission permission="users:write">
  <UserManagementPanel />
</RequirePermission>

<RequireAnyPermission permissions={['chats:read', 'chats:write']}>
  <ChatInterface />
</RequireAnyPermission>
```

#### **Tenant Context**
```typescript
// TenantProvider.tsx
export function TenantProvider({ children }: TenantProviderProps) {
  const [state, setState] = useState<TenantState>({
    currentTenant: null,
    availableTenants: [],
    isLoading: true,
    error: null,
  });

  const switchTenant = (tenantId: string) => {
    const tenant = state.availableTenants.find(t => t.id === tenantId);
    if (tenant) {
      setState(prev => ({ ...prev, currentTenant: tenant }));
      localStorage.setItem('current_tenant_id', tenantId);
    }
  };

  // ... rest of implementation
}
```

#### **API Client**
```typescript
// client.ts
class ApiClient {
  private setupInterceptors() {
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = getStoredToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Add tenant ID if available
        const tenantId = this.getTenantId();
        if (tenantId) {
          config.headers['X-Tenant-ID'] = tenantId;
        }

        return config;
      }
    );
  }

  private getTenantId(): string | null {
    return localStorage.getItem('current_tenant_id');
  }
}
```

### **Backend Implementation**

#### **Auth Middleware**
```typescript
// auth.ts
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

#### **Permission Middleware**
```typescript
// permissions.ts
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
```

#### **Route Implementation**
```typescript
// chats.ts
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

router.post(
  '/',
  requireTenant(),
  requirePermission('chats:write'),
  async (req: AuthenticatedRequest, res) => {
    const { tenantId } = req.auth!;
    const chatData = req.body;
    
    const newChat = await chatController.createChat(tenantId, chatData);
    res.status(201).json({ success: true, data: newChat });
  }
);
```

### **Database Schema**

#### **Core Tables**
```sql
-- Platform users (controlled by SaaS company)
CREATE TABLE platform_users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  global_role VARCHAR(50) NOT NULL DEFAULT 'viewer',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tenants (companies)
CREATE TABLE tenants (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  domain VARCHAR(255) UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  settings JSONB,
  subscription JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tenant users (client company employees)
CREATE TABLE tenant_users (
  user_id UUID REFERENCES platform_users(id),
  tenant_id UUID REFERENCES tenants(id),
  tenant_role VARCHAR(50) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  joined_at TIMESTAMP DEFAULT NOW(),
  
  PRIMARY KEY (user_id, tenant_id)
);

-- Tenant-scoped data
CREATE TABLE chats (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  customer_name VARCHAR(255),
  platform VARCHAR(50),
  status VARCHAR(50),
  last_message TEXT,
  last_message_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_chats_tenant_id ON chats(tenant_id);
CREATE INDEX idx_tenant_users_tenant_id ON tenant_users(tenant_id);
CREATE INDEX idx_tenant_users_user_id ON tenant_users(user_id);
```

---

## ✅ **Best Practices**

### **Security Best Practices**

1. **Always Validate Tenant Context**
   - Every API request must include tenant validation
   - Never trust client-provided tenant IDs
   - Use JWT tokens for tenant context

2. **Implement Role Hierarchy**
   - Higher roles inherit permissions from lower roles
   - Use permission-based checks, not role-based checks
   - Validate permissions at both frontend and backend

3. **Database Security**
   - Always include tenant_id in WHERE clauses
   - Use database constraints for data integrity
   - Implement row-level security where possible

4. **JWT Security**
   - Use short-lived tokens (24 hours max)
   - Include tenant context in JWT payload
   - Validate token signature on every request

### **Performance Best Practices**

1. **Efficient Queries**
   - Index tenant_id columns
   - Use composite indexes for common query patterns
   - Implement pagination for large datasets

2. **Caching Strategy**
   - Cache user permissions per tenant
   - Cache tenant information
   - Use Redis for session management

3. **API Optimization**
   - Batch related queries
   - Use GraphQL for complex data fetching
   - Implement request/response compression

### **Scalability Best Practices**

1. **Multi-Tenant Architecture**
   - Use tenant isolation at database level
   - Implement tenant-aware caching
   - Design for horizontal scaling

2. **User Management**
   - Support multiple tenants per user
   - Implement efficient tenant switching
   - Use role inheritance for permission management

3. **Monitoring & Analytics**
   - Track tenant usage patterns
   - Monitor permission check performance
   - Implement audit logging for security events

### **Development Best Practices**

1. **Type Safety**
   - Use TypeScript for all code
   - Define strict interfaces for all data structures
   - Implement runtime validation

2. **Testing Strategy**
   - Unit tests for permission logic
   - Integration tests for tenant isolation
   - E2E tests for user workflows

3. **Documentation**
   - Document all permission requirements
   - Maintain API documentation
   - Create user role guides

---

## 📚 **Additional Resources**

### **Related Documentation**
- [Frontend RBAC Implementation](./ARCHITECTURE_UPGRADE.md)
- [Backend RBAC Architecture](./BACKEND_RBAC_ARCHITECTURE.md)
- [Backend RBAC Example](./BACKEND_RBAC_EXAMPLE.md)
- [Authentication Setup](./AUTH_SETUP.md)

### **Key Concepts**
- **RBAC**: Role-Based Access Control
- **Multi-Tenancy**: Multiple companies using same platform
- **Tenant Isolation**: Complete data separation between companies
- **Permission Inheritance**: Higher roles get lower role permissions
- **JWT Tokens**: Secure authentication and authorization
- **Middleware**: Request processing and validation

### **Security Considerations**
- **Principle of Least Privilege**: Users get minimal necessary permissions
- **Defense in Depth**: Multiple security layers
- **Audit Trail**: Log all permission changes and access attempts
- **Regular Reviews**: Periodically review user permissions and roles

---

*This documentation provides a comprehensive guide to implementing RBAC and multi-tenant architecture in a SaaS application. For specific implementation details, refer to the code examples and related documentation files.* 