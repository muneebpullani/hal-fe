# Deployment Configuration for hal-fe
# This file contains deployment-specific settings and scripts

# =============================================================================
# Build Configuration
# =============================================================================

# Production build command
# npm run build

# Development server command  
# npm run dev

# Production server command
# npm run start

# =============================================================================
# Environment Configuration
# =============================================================================
# Single .env file for all environments
# Update values in .env file for different environments

# =============================================================================
# Deployment Checklist
# =============================================================================

# Pre-deployment:
# [ ] Update .env file with production values
# [ ] Verify Firebase project configurations
# [ ] Test API endpoints are accessible
# [ ] Verify tenant slug configuration
# [ ] Run build command: npm run build
# [ ] Test production build locally: npm run start

# Post-deployment:
# [ ] Verify chatbox routes are accessible
# [ ] Test Firebase FCM notifications
# [ ] Test Firebase authentication
# [ ] Test API integration
# [ ] Monitor error logs
# [ ] Verify static assets are serving
# [ ] Test service worker registration
# [ ] Verify HTTPS configuration
# [ ] Test FCM token generation in production

# =============================================================================
# Environment Variables in .env file
# =============================================================================

# API Configuration
VITE_API_BASE_URL=http://localhost:8000

# Firebase hal-ai-30790 (FCM Notifications)
VITE_FIREBASE_HAL_AI_API_KEY=AIzaSyD7u_6TWovErLpT3VABAKxsnumHDOQFRFo
VITE_FIREBASE_HAL_AI_AUTH_DOMAIN=hal-ai-30790.firebaseapp.com
VITE_FIREBASE_HAL_AI_PROJECT_ID=hal-ai-30790
VITE_FIREBASE_HAL_AI_STORAGE_BUCKET=hal-ai-30790.firebasestorage.app
VITE_FIREBASE_HAL_AI_MESSAGING_SENDER_ID=304585171966
VITE_FIREBASE_HAL_AI_APP_ID=1:304585171966:web:d76e99af6786c81bce16af
# Production VAPID Key (get from Firebase Console > Project Settings > Cloud Messaging)
VITE_FIREBASE_HAL_AI_VAPID_KEY=BD26dlPvE7w3Tr1TxnICUVVufiCavo7oAeelkiXmSaJeXAYpk2PPau4lQTPG8_XDcWRjRBLdfY1rHfZDq32a2IY

# Firebase hello-firebase (Webchat Authentication)
VITE_FIREBASE_HELLO_API_KEY=AIzaSyD7u_6TWovErLpT3VABAKxsnumHDOQFRFo
VITE_FIREBASE_HELLO_AUTH_DOMAIN=hal-ai-30790.firebaseapp.com
VITE_FIREBASE_HELLO_PROJECT_ID=hal-ai-30790
VITE_FIREBASE_HELLO_STORAGE_BUCKET=hal-ai-30790.firebasestorage.app
VITE_FIREBASE_HELLO_MESSAGING_SENDER_ID=304585171966
VITE_FIREBASE_HELLO_APP_ID=1:304585171966:web:d76e99af6786c81bce16af

# Chatbox Configuration
VITE_DEFAULT_TENANT_SLUG=test-tenant
VITE_CHATBOX_WIDGET_ENABLED=true
VITE_CHATBOX_NOTIFICATIONS_ENABLED=true
VITE_CHATBOX_VOICE_ENABLED=true
VITE_CHATBOX_FILE_UPLOAD_ENABLED=true

# Development/Production Settings
VITE_DEBUG_MODE=true
VITE_REACT_QUERY_DEVTOOLS=true
VITE_PRODUCTION_MODE=false
VITE_ANALYTICS_ENABLED=false
VITE_ERROR_REPORTING_ENABLED=false

# =============================================================================
# Production Environment Variables
# =============================================================================
# For production deployment, update these values:

# Production API Configuration
# VITE_API_BASE_URL=https://your-production-api.com

# Production Firebase Configuration (if using different project)
# VITE_FIREBASE_HAL_AI_API_KEY=your_production_api_key
# VITE_FIREBASE_HAL_AI_PROJECT_ID=your_production_project_id
# VITE_FIREBASE_HAL_AI_MESSAGING_SENDER_ID=your_production_sender_id
# VITE_FIREBASE_HAL_AI_VAPID_KEY=your_production_vapid_key

# Production Settings
# VITE_DEBUG_MODE=false
# VITE_REACT_QUERY_DEVTOOLS=false
# VITE_PRODUCTION_MODE=true
# VITE_ANALYTICS_ENABLED=true
# VITE_ERROR_REPORTING_ENABLED=true

# =============================================================================
# Docker Configuration (if using Docker)
# =============================================================================

# Dockerfile is already configured in the project root
# Build command: docker build -t hal-fe .
# Run command: docker run -p 3000:3000 hal-fe

# =============================================================================
# Health Check Endpoints
# =============================================================================

# Root route: GET /
# Chatbox route: GET /:tenantSlug/chatbox
# Chat playground: GET /chat-playground (requires authentication)

# =============================================================================
# Monitoring and Logging
# =============================================================================

# Enable error reporting in production
# Monitor Firebase FCM delivery rates
# Monitor API response times
# Monitor chatbox usage metrics
# Monitor authentication success rates
# Monitor service worker registration success
# Monitor FCM token generation success

# =============================================================================
# Production Troubleshooting
# =============================================================================

# Common Production Issues:
# 1. Service Worker not registering
#    - Check HTTPS configuration
#    - Verify firebase-messaging-sw.js is accessible
#    - Check browser console for errors

# 2. FCM Token generation failing
#    - Verify Firebase project configuration
#    - Check VAPID key configuration
#    - Verify service worker registration

# 3. FCM Messages not received
#    - Check Firebase project settings
#    - Verify messaging sender ID
#    - Check browser notification permissions

# 4. HTTPS Issues
#    - Ensure all traffic is HTTPS
#    - Check SSL certificate validity
#    - Verify domain configuration
