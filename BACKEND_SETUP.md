# Backend Setup Guide

## 🚀 Required Endpoints

Your backend needs to implement these endpoints to work with the new onboarding flow:

### 1. User State Endpoint
```
GET /user-state
```

**Response Format:**
```json
{
  "status": "needs_tenant" | "has_tenants" | "has_tenants_needs_onboarding" | "has_invitations" | "user_not_found" | "error",
  "user_id": "string",
  "email": "string",
  "active_memberships": [
    {
      "tenant_id": "string",
      "role": "string",
      "status": "string"
    }
  ],
  "pending_invitations": [
    {
      "invite_id": "string",
      "email": "string",
      "tenant_name": "string",
      "role": "string",
      "expires_at": 1234567890
    }
  ],
  "onboarding_step": "string | null",
  "onboarding_completed": "boolean",
  "tenant_onboarding": {
    "tenant_id": "string",
    "is_complete": "boolean",
    "current_step": "string | null",
    "completed_steps": ["string"],
    "required_steps": ["string"],
    "progress_score": 0.0,
    "next_step": {
      "key": "string",
      "title": "string",
      "description": "string"
    } | null
  } | null
}
```

### 2. Tenant Onboarding Endpoints

#### Get Onboarding Summary
```
GET /tenant-onboarding/{tenant_id}/summary
```

#### Get Full Onboarding Details
```
GET /tenant-onboarding/{tenant_id}
```

#### Update Onboarding Step
```
PATCH /tenant-onboarding/{tenant_id}/steps/{step_key}
```

**Request Body:**
```json
{
  "status": "COMPLETED" | "SKIPPED" | "NOT_APPLICABLE",
  "reason_code": "string | null",
  "reason_text": "string | null"
}
```

#### Initialize Onboarding
```
POST /tenant-onboarding/{tenant_id}/initialize
```

## 🔧 CORS Configuration

Make sure your backend allows CORS requests from the frontend:

### FastAPI
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Express.js
```javascript
const cors = require('cors');

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));
```

## 🎯 Status Values

The frontend expects these status values:

- `needs_tenant` → User has no tenants, redirect to company creation
- `has_tenants_needs_onboarding` → User has tenants but onboarding incomplete, redirect to current step
- `has_tenants` → User has tenants and onboarding complete, redirect to dashboard
- `has_invitations` → User has pending invitations, redirect to invitations page
- `user_not_found` → User not found, redirect to error page
- `error` → System error, redirect to error page

## 📝 Onboarding Steps

The frontend expects these step keys:

- `company_setup` → Company profile setup
- `create_first_agent` → Create first AI agent
- `connect_channel` → Connect communication channel
- `first_test_message` → Send test message
- `invite_members` → Invite team members (optional)

## 🚀 Testing

1. Start your backend server on port 8000
2. Start the frontend: `npm run dev`
3. Navigate to `http://localhost:5174/onboarding`
4. The app will now use real data from your backend

## 🔍 Debugging

If you see connection errors:
1. Check that your backend is running on port 8000
2. Verify CORS is configured correctly
3. Check that the `/user-state` endpoint exists
4. Look at browser network tab for specific error details
