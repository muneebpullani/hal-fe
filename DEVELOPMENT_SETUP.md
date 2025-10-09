# Development Setup Guide

## 🚀 Quick Start

### 1. Environment Variables
Create a `.env.local` file in your project root:

```bash
# API Configuration
VITE_API_BASE_URL=http://localhost:8000

# Feature Flags
VITE_ENABLE_USER_STATE_ROUTING=true
```

### 2. Backend CORS Configuration
Add CORS support to your backend to allow requests from the frontend:

**For FastAPI:**
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**For Express.js:**
```javascript
const cors = require('cors');

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

### 3. Backend Endpoints
Make sure your backend implements the required endpoints:

- `GET /user-state` - Returns user state for routing
- `GET /tenant-onboarding/{tenant_id}/summary` - Get onboarding summary
- `GET /tenant-onboarding/{tenant_id}` - Get full onboarding details
- `PATCH /tenant-onboarding/{tenant_id}/steps/{step_key}` - Update step status
- `POST /tenant-onboarding/{tenant_id}/initialize` - Initialize onboarding

### 4. Development Mode
The frontend now includes a development mode that:
- Uses mock data when the backend is not available
- Handles CORS errors gracefully
- Provides fallback user state for testing

## 🔧 Troubleshooting

### CORS Errors
If you see CORS errors, make sure:
1. Your backend has CORS middleware configured
2. The frontend URL is allowed in the CORS origins
3. The backend is running on the correct port

### 500 Internal Server Error
If you see 500 errors:
1. Check that the `/user-state` endpoint exists in your backend
2. Verify the endpoint returns the correct data structure
3. Check backend logs for specific error details

## 📝 Testing the Onboarding Flow

1. **Start the frontend**: `npm run dev`
2. **Navigate to**: `http://localhost:5173/onboarding`
3. **Test the flow**: Go through each step of the onboarding process

The onboarding flow includes:
- Welcome step
- Company setup
- Create agent
- Connect channel
- Test message
- Invite members

## 🎯 Next Steps

1. **Backend Integration**: Implement the required API endpoints
2. **CORS Configuration**: Set up CORS in your backend
3. **Testing**: Test the complete onboarding flow
4. **Customization**: Customize the UI components as needed
