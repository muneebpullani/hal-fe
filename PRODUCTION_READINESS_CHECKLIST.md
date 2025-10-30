# Production Readiness Checklist for FCM Notifications

## ✅ Pre-Deployment Checklist

### Environment Configuration
- [ ] Update `.env` file with production values
- [ ] Set `VITE_PRODUCTION_MODE=true`
- [ ] Configure production API URL
- [ ] Update Firebase project configuration if needed
- [ ] Set production VAPID key

### Firebase Configuration
- [ ] Verify Firebase project settings
- [ ] Check messaging sender ID
- [ ] Verify VAPID key in Firebase Console
- [ ] Test Firebase authentication
- [ ] Verify service worker configuration

### Build & Deploy
- [ ] Run `npm run build`
- [ ] Test production build locally
- [ ] Deploy to production environment
- [ ] Verify HTTPS configuration
- [ ] Check SSL certificate validity

## ✅ Post-Deployment Verification

### Service Worker
- [ ] Service worker registers successfully
- [ ] `firebase-messaging-sw.js` is accessible
- [ ] No service worker errors in console
- [ ] Service worker updates work correctly

### FCM Token Generation
- [ ] FCM tokens generate successfully
- [ ] No token generation errors
- [ ] Tokens are valid and not expired
- [ ] Token refresh works correctly

### FCM Message Delivery
- [ ] FCM messages are received
- [ ] AI responses appear in chat
- [ ] Typing indicators work
- [ ] Background notifications work
- [ ] Notification clicks work correctly

### Browser Compatibility
- [ ] Chrome/Chromium browsers work
- [ ] Firefox works (if supported)
- [ ] Safari works (if supported)
- [ ] Mobile browsers work
- [ ] Notification permissions work

## 🚨 Common Production Issues & Solutions

### Service Worker Not Registering
**Symptoms:** Console errors about service worker registration
**Solutions:**
- Verify HTTPS configuration
- Check `firebase-messaging-sw.js` is accessible at root
- Ensure proper MIME type for service worker
- Check Content Security Policy headers

### FCM Token Generation Failing
**Symptoms:** No FCM tokens generated, console errors
**Solutions:**
- Verify Firebase project configuration
- Check VAPID key is correct
- Ensure service worker is registered first
- Check browser notification permissions

### FCM Messages Not Received
**Symptoms:** Messages sent but no responses received
**Solutions:**
- Verify Firebase project settings
- Check messaging sender ID
- Verify backend FCM configuration
- Check browser notification permissions

### HTTPS Issues
**Symptoms:** Mixed content errors, service worker failures
**Solutions:**
- Ensure all traffic is HTTPS
- Check SSL certificate validity
- Verify domain configuration
- Update CSP headers if needed

## 📊 Monitoring & Debugging

### Console Logs to Monitor
- `🔥 Firebase Apps Initialized`
- `✅ Service Worker registered successfully`
- `✅ FCM Token Generated Successfully`
- `📨 Received background message`
- `🎮 AI Response FCM received`

### Error Logs to Watch
- `🚨 Production FCM Error Details`
- `🚨 Production Service Worker Error`
- `❌ Service Worker registration failed`
- `Failed to initialize FCM`

### Performance Metrics
- Service worker registration success rate
- FCM token generation success rate
- Message delivery success rate
- Notification click-through rate

## 🔧 Production Environment Variables

```bash
# Required for production
VITE_PRODUCTION_MODE=true
VITE_DEBUG_MODE=false
VITE_API_BASE_URL=https://your-production-api.com
VITE_FIREBASE_HAL_AI_VAPID_KEY=your_production_vapid_key

# Optional optimizations
VITE_REACT_QUERY_DEVTOOLS=false
VITE_ANALYTICS_ENABLED=true
VITE_ERROR_REPORTING_ENABLED=true
```

## 🚀 Deployment Commands

```bash
# Build for production
npm run build

# Test production build locally
npm run start

# Deploy (example with Vercel)
vercel --prod

# Deploy (example with Netlify)
netlify deploy --prod
```

## 📞 Support & Troubleshooting

If you encounter issues in production:

1. Check browser console for errors
2. Verify all environment variables are set
3. Test service worker registration
4. Verify FCM token generation
5. Check Firebase project configuration
6. Review deployment logs
7. Test on different browsers/devices
