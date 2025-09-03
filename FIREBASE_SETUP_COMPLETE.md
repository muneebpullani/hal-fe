# Firebase Setup Complete Guide for HAL AI Project

## 🎯 **Current Status**
✅ Firebase project credentials obtained  
✅ Service account configured  
✅ Frontend configuration complete  
⏳ Backend integration needed  

## 🔑 **Firebase Configuration**

### 1. **Frontend Configuration Status**

✅ **COMPLETE!** Your Firebase web app is fully configured with:
- API Key: `AIzaSyD7u_6TWovErLpT3VABAKxsnumHDOQFRFo`
- App ID: `1:304585171966:web:d76e99af6786c81bce16af`
- Project ID: `hal-ai-30790`
- Auth Domain: `hal-ai-30790.firebaseapp.com`

### 2. **Environment Variables (Optional)**

Since we've hardcoded the Firebase config, you only need this for your API:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3000
```

## 🔧 **Backend Requirements**

Your backend needs to implement these endpoints to work with Firebase authentication:

### 1. **Google Authentication Endpoint**

```
POST /auth/google
Content-Type: application/json

{
  "idToken": "firebase-id-token-here"
}
```

**Backend Implementation Steps:**

1. **Install Firebase Admin SDK:**
   ```bash
   npm install firebase-admin
   ```

2. **Initialize Firebase Admin:**
   ```javascript
   const admin = require('firebase-admin');
   
   // Use your service account file
   const serviceAccount = require('./hal-ai-30790-firebase-adminsdk-fbsvc-aafe7f7a88.json');
   
   admin.initializeApp({
     credential: admin.credential.cert(serviceAccount),
     projectId: 'hal-ai-30790'
   });
   ```

3. **Verify Firebase ID Token:**
   ```javascript
   app.post('/auth/google', async (req, res) => {
     try {
       const { idToken } = req.body;
       
       // Verify the Firebase ID token
       const decodedToken = await admin.auth().verifyIdToken(idToken);
       
       // Extract user information
       const { uid, email, name, picture } = decodedToken;
       
       // Check if user exists in your database
       let user = await findUserByFirebaseUid(uid);
       
       if (!user) {
         // Create new user
         user = await createUser({
           firebaseUid: uid,
           email,
           name,
           avatar: picture,
           // Add other required fields
         });
       } else {
         // Update last login
         await updateUserLastLogin(user.id);
       }
       
       // Generate your JWT token
       const accessToken = generateJWT(user);
       
       res.json({
         user: {
           id: user.id,
           email: user.email,
           name: user.name,
           role: user.role,
           tenantId: user.tenantId,
           tenantRole: user.tenantRole,
           isActive: user.isActive,
           lastLoginAt: new Date().toISOString()
         },
         access_token: accessToken
       });
       
     } catch (error) {
       console.error('Google auth error:', error);
       res.status(401).json({ 
         message: 'Invalid Firebase token' 
       });
     }
   });
   ```

### 2. **User Management Functions**

```javascript
// Find user by Firebase UID
async function findUserByFirebaseUid(firebaseUid) {
  // Query your database
  return await db.user.findFirst({
    where: { firebaseUid }
  });
}

// Create new user
async function createUser(userData) {
  return await db.user.create({
    data: {
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      role: 'user', // Default role
      tenantRole: 'user' // Default tenant role
    }
  });
}

// Update last login
async function updateUserLastLogin(userId) {
  return await db.user.update({
    where: { id: userId },
    data: { lastLoginAt: new Date() }
  });
}
```

### 3. **Database Schema Updates**

You'll need to add a `firebaseUid` field to your user table:

```sql
ALTER TABLE users ADD COLUMN firebase_uid VARCHAR(255) UNIQUE;
CREATE INDEX idx_users_firebase_uid ON users(firebase_uid);
```

## 🚀 **How It Works**

1. **User clicks "Continue with Google"**
2. **Firebase opens Google OAuth popup**
3. **User authenticates with Google**
4. **Firebase returns user data + ID token**
5. **Frontend sends ID token to your backend**
6. **Backend verifies token with Firebase Admin SDK**
7. **Backend creates/updates user in your database**
8. **Backend returns your JWT token**
9. **Frontend stores JWT and redirects to dashboard**

## 🔒 **Security Considerations**

- ✅ **Always verify Firebase tokens** on backend
- ✅ **Never trust frontend data** - verify everything server-side
- ✅ **Use HTTPS** in production
- ✅ **Implement rate limiting** on auth endpoints
- ✅ **Log authentication attempts** for security monitoring

## 📱 **Testing**

1. **Complete Firebase Console setup**
2. **Add environment variables**
3. **Implement backend endpoints**
4. **Test Google sign-in flow**
5. **Verify user creation in your database**

## 🆘 **Troubleshooting**

- **CORS issues**: Ensure your backend allows requests from your frontend domain
- **Token verification fails**: Check that Firebase Admin SDK is properly initialized
- **User not created**: Verify database schema and user creation logic
- **Environment variables**: Double-check all Firebase config values

## 📞 **Next Steps**

1. ✅ **Frontend Firebase config** - COMPLETE!
2. **Implement the backend endpoint** `/auth/google` as shown above
3. **Test the complete authentication flow**
4. **Deploy and monitor** the authentication system

Your Firebase project is ready to go! The frontend is 100% configured - you just need the backend endpoint! 🎉
