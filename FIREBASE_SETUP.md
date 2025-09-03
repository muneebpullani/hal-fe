# Firebase Google Authentication Setup

This project now includes Firebase Google authentication alongside the existing email/password login system.

## Setup Instructions

### 1. Firebase Project Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable Authentication in the Firebase console
4. Go to Authentication > Sign-in method
5. Enable Google as a sign-in provider
6. Configure the OAuth consent screen if needed

### 2. Environment Variables

Create a `.env` file in your project root with the following Firebase configuration:

```env
VITE_FIREBASE_API_KEY=your-api-key-here
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=your-app-id
```

### 3. Backend Integration

Your backend needs to handle Google authentication tokens. The frontend will send the Firebase ID token to your backend endpoint `/auth/google`.

**Expected Backend Endpoint:**
```
POST /auth/google
Content-Type: application/json

{
  "idToken": "firebase-id-token-here"
}
```

**Expected Response:**
```json
{
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user",
    "tenantId": "tenant-123",
    "tenantRole": "user",
    "isActive": true,
    "lastLoginAt": "2024-01-15T10:30:00Z"
  },
  "access_token": "your-jwt-token"
}
```

### 4. How It Works

1. User clicks "Continue with Google" button
2. Firebase opens Google OAuth popup
3. User authenticates with Google
4. Firebase returns user data and ID token
5. Frontend sends ID token to your backend
6. Backend verifies token with Firebase Admin SDK
7. Backend creates/updates user and returns your JWT token
8. Frontend stores the JWT token and redirects to dashboard

### 5. Security Considerations

- Always verify Firebase ID tokens on the backend using Firebase Admin SDK
- Implement proper user creation/update logic in your backend
- Consider implementing additional security measures like email verification
- Handle user profile updates when users sign in with Google

### 6. Testing

1. Start your development server: `npm run dev`
2. Navigate to `/login`
3. Click "Continue with Google"
4. Complete Google authentication
5. Verify you're redirected to the dashboard

### 7. Troubleshooting

- **CORS Issues**: Ensure your Firebase project allows your domain
- **Token Verification**: Check that your backend is properly verifying Firebase tokens
- **User Creation**: Verify your backend logic for creating/updating users
- **Environment Variables**: Double-check all Firebase config values are correct

## Components Added

- `GoogleSignInButton`: Styled Google sign-in button using shadcn/ui
- Firebase configuration in `app/lib/firebase.ts`
- Updated `AuthContext` with `loginWithGoogle` method
- Enhanced login page with modern UI components

## Dependencies Added

- `firebase`: Firebase SDK for authentication
- `@radix-ui/*`: Radix UI primitives for accessible components
- `shadcn/ui`: Modern component library built on Radix UI
- `lucide-react`: Icon library for the Google button

