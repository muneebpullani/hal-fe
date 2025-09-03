# Authentication Setup

This project includes a complete authentication system built with React Router v7, TypeScript, and Tailwind CSS.

## Features

- ✅ User login with email/password
- ✅ Protected routes
- ✅ Authentication context with React hooks
- ✅ Token-based authentication with localStorage
- ✅ Automatic token validation on app load
- ✅ Logout functionality
- ✅ Loading states and error handling
- ✅ Responsive UI with Tailwind CSS

## File Structure

```
app/
├── lib/
│   └── auth.ts                 # Authentication utilities and types
├── contexts/
│   └── AuthContext.tsx         # Authentication context provider
├── components/
│   ├── ProtectedRoute.tsx      # Route protection component
│   ├── Navigation.tsx          # Navigation bar
│   └── LoadingSpinner.tsx      # Loading spinner component
├── routes/
│   ├── login.tsx               # Login page
│   ├── dashboard.tsx           # Protected dashboard page
│   └── home.tsx                # Home page
└── root.tsx                    # Root component with AuthProvider
```

## API Endpoints

The authentication system expects the following backend endpoints:

### Type Optimization

The system uses two different user interfaces for optimization:

- **`UserProfile`**: Used in login responses (excludes `createdAt`/`updatedAt` timestamps)
- **`User`**: Used in app state and `/api/me` endpoint (includes all fields)

This optimization reduces login response payload size and improves performance.

### POST /login
**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "admin",
    "tenantId": "tenant-123",
    "tenantRole": "admin",
    "isActive": true,
    "lastLoginAt": "2024-01-15T10:30:00Z"
  },
  "token": "jwt-token-here"
}
```

### GET /api/me
**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "user-id",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "admin",
  "tenantId": "tenant-123",
  "tenantRole": "admin",
  "isActive": true,
  "lastLoginAt": "2024-01-15T10:30:00Z",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

## Usage

### Using the Authentication Hook

```tsx
import { useAuth } from '../contexts/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, login, logout, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      <h1>Welcome, {user?.name}!</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Protecting Routes

```tsx
import { ProtectedRoute } from '../components/ProtectedRoute';

function MyProtectedPage() {
  return (
    <ProtectedRoute>
      <div>This content is only visible to authenticated users</div>
    </ProtectedRoute>
  );
}
```

## Configuration

### Environment Variables

You may want to add environment variables for API endpoints:

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_AUTH_ENDPOINT=/login
VITE_USER_ENDPOINT=/api/me
```

Then update the auth utilities in `app/lib/auth.ts` to use these variables.

### Customization

- **Token Storage**: Currently uses localStorage. You can modify `getStoredToken`, `setStoredToken`, and `removeStoredToken` in `app/lib/auth.ts` to use different storage methods.
- **Error Handling**: Customize error messages and handling in the `AuthContext.tsx` and login form.
- **UI**: All components use Tailwind CSS and can be easily customized.

## Security Considerations

1. **HTTPS**: Always use HTTPS in production
2. **Token Expiration**: Implement token refresh logic if needed
3. **CSRF Protection**: Consider adding CSRF tokens for login requests
4. **Input Validation**: Add client-side validation for login forms
5. **Rate Limiting**: Implement rate limiting on the backend

## Testing

To test the authentication flow:

1. Start the development server: `npm run dev`
2. Navigate to `/login`
3. Enter test credentials
4. You should be redirected to `/dashboard` upon successful login
5. Try accessing `/dashboard` directly without logging in - you should be redirected to `/login`

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure your backend allows requests from your frontend domain
2. **Token Not Stored**: Check browser localStorage and ensure the token is being set correctly
3. **Route Protection Not Working**: Verify that `ProtectedRoute` is wrapping the correct components
4. **TypeScript Errors**: Run `npm run typecheck` to check for type issues

### Debug Mode

Add this to your component to debug authentication state:

```tsx
const auth = useAuth();
console.log('Auth state:', auth);
``` 