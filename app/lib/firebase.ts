import { initializeApp, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithCustomToken as firebaseSignInWithCustomToken, signInAnonymously as firebaseSignInAnonymously, type User as FirebaseUser } from 'firebase/auth';
import { getMessaging, getToken, onMessage, type Messaging } from 'firebase/messaging';

// Production environment detection
const isProduction = import.meta.env.PROD || import.meta.env.VITE_PRODUCTION_MODE === 'true';
const isDevelopment = import.meta.env.DEV;

// Browser detection (only on client side)
const isSafari = typeof window !== 'undefined' && typeof navigator !== 'undefined' ? /^((?!chrome|android).)*safari/i.test(navigator.userAgent) : false;
const isChrome = typeof window !== 'undefined' && typeof navigator !== 'undefined' ? /chrome/i.test(navigator.userAgent) && !/edge/i.test(navigator.userAgent) : false;
const isFirefox = typeof window !== 'undefined' && typeof navigator !== 'undefined' ? /firefox/i.test(navigator.userAgent) : false;
const isEdge = typeof window !== 'undefined' && typeof navigator !== 'undefined' ? /edge/i.test(navigator.userAgent) : false;

// Safari version detection for FCM support
const getSafariVersion = () => {
  if (!isSafari || typeof navigator === 'undefined') return null;
  
  const match = navigator.userAgent.match(/Version\/(\d+)\.(\d+)/);
  if (match) {
    const major = parseInt(match[1], 10);
    const minor = parseInt(match[2], 10);
    return { major, minor, version: `${major}.${minor}` };
  }
  return null;
};

const safariVersion = getSafariVersion();
const supportsSafariFCM = isSafari && safariVersion && safariVersion.major >= 16;

// FCM support detection (only on client side)
const supportsFCM = typeof window !== 'undefined' && typeof navigator !== 'undefined' ? 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window : false;
const supportsServiceWorker = typeof window !== 'undefined' && typeof navigator !== 'undefined' ? 'serviceWorker' in navigator : false;

// Firebase configuration for hal-ai-30790 project
const firebaseConfig = {
  apiKey: "AIzaSyD7u_6TWovErLpT3VABAKxsnumHDOQFRFo",
  authDomain: "hal-ai-30790.firebaseapp.com",
  projectId: "hal-ai-30790",
  messagingSenderId: "304585171966",
  appId: "1:304585171966:web:d76e99af6786c81bce16af",
  measurementId: "G-CHSQNSS1DB"
};

// Initialize Firebase app (singleton)
let app: FirebaseApp;
try {
  app = getApp('hal-ai-30790');
} catch {
  app = initializeApp(firebaseConfig, 'hal-ai-30790');
}

// Get auth instance (singleton)
export const auth = getAuth(app);

// Configure Google provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Initialize Firebase Cloud Messaging (singleton)
let messaging: Messaging | null = null;
if (typeof window !== 'undefined' && typeof navigator !== 'undefined' && (supportsFCM || supportsSafariFCM)) {
  try {
    messaging = getMessaging(app);
    console.log('✅ Firebase Cloud Messaging initialized successfully');
    
    // Safari-specific logging
    if (isSafari) {
      if (supportsSafariFCM) {
        console.log('🍎 Safari detected - FCM is supported!');
        console.log('🍎 Safari version:', safariVersion?.version);
        console.log('🍎 Safari FCM requirements:');
        console.log('  - Permission must be requested in user action');
        console.log('  - iOS/iPadOS requires PWA and home screen installation');
        console.log('  - Uses Apple Push Notification service');
      } else {
        console.log('🍎 Safari detected - FCM not supported');
        console.log('🍎 Safari version:', safariVersion?.version, '(requires 16.1+)');
        console.log('🍎 Consider implementing alternative notification methods');
      }
    }
  } catch (error) {
    console.warn('Firebase Cloud Messaging not supported in this environment:', error);
  }
} else {
  if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
    console.warn('🚫 FCM not supported in this browser:', {
      userAgent: navigator.userAgent,
      supportsFCM,
      supportsServiceWorker,
      supportsSafariFCM,
      safariVersion: safariVersion?.version,
      browser: { safari: isSafari, chrome: isChrome, firefox: isFirefox, edge: isEdge }
    });
  }
}

// Service worker registration
export const registerServiceWorker = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    console.warn('Service Worker not supported in this browser');
    return false;
  }

  try {
    console.log('🔧 Registering service worker...');
    console.log('🌍 Environment:', isProduction ? 'PRODUCTION' : 'DEVELOPMENT');
    console.log('🍎 Safari detected:', isSafari);
    
    const registrationOptions: RegistrationOptions = {
      scope: '/',
      updateViaCache: isSafari ? 'none' as ServiceWorkerUpdateViaCache : undefined
    };
    
    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', registrationOptions);
    
    console.log('✅ Service Worker registered successfully:', {
      scope: registration.scope,
      updateViaCache: registration.updateViaCache,
      environment: isProduction ? 'PRODUCTION' : 'DEVELOPMENT',
      browser: isSafari ? 'Safari' : 'Other',
      safariVersion: safariVersion?.version
    });

    // Safari-specific: Wait for service worker to be ready
    if (isSafari) {
      console.log('🍎 Safari detected: Waiting for service worker to be ready...');
      try {
        await navigator.serviceWorker.ready;
        console.log('🍎 Safari: Service worker is ready');
      } catch (readyError) {
        console.warn('🍎 Safari: Service worker ready check failed:', readyError);
      }
    }
    
    // Set up periodic updates
    const updateInterval = setInterval(() => {
      if (registration.active) {
        console.log('🔄 Checking for service worker updates...');
        registration.update().catch((updateError) => {
          console.warn('⚠️ Service worker update check failed:', updateError);
        });
      }
    }, 300000); // Every 5 minutes
    
    // Check for updates in production
    if (isProduction) {
      registration.addEventListener('updatefound', () => {
        console.log('🔄 Service Worker update found, reloading...');
        clearInterval(updateInterval);
        window.location.reload();
      });
    }
    
    // Store registration for cleanup
    (window as any).__serviceWorkerRegistration = registration;
    (window as any).__serviceWorkerUpdateInterval = updateInterval;
    
    return true;
  } catch (error) {
    console.error('❌ Service Worker registration failed:', error);
    return false;
  }
};

// Cleanup service worker resources
export const cleanupServiceWorker = (): void => {
  try {
    const updateInterval = (window as any).__serviceWorkerUpdateInterval;
    if (updateInterval) {
      clearInterval(updateInterval);
      (window as any).__serviceWorkerUpdateInterval = null;
      console.log('🧹 Service worker update interval cleared');
    }
    
    const registration = (window as any).__serviceWorkerRegistration;
    if (registration) {
      registration.unregister().then((success) => {
        if (success) {
          console.log('🧹 Service worker unregistered successfully');
        } else {
          console.warn('⚠️ Service worker unregistration failed');
        }
      });
      (window as any).__serviceWorkerRegistration = null;
    }
  } catch (error) {
    console.error('❌ Error cleaning up service worker:', error);
  }
};

// Authentication functions
export const signInWithGoogle = async (): Promise<FirebaseUser> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: any) {
    console.error('Google sign-in error:', error);
    
    if (error.code === 'auth/unauthorized-domain') {
      console.error('🚨 Firebase Unauthorized Domain Error:', {
        error: error.message,
        currentDomain: window.location.hostname,
        currentOrigin: window.location.origin,
        suggestion: 'Add localhost:5173 to Firebase authorized domains'
      });
      
      throw new Error('Authentication domain not authorized. Please contact support or try using a different browser.');
    }
    
    throw error;
  }
};

// Notification permission management
export const requestNotificationPermission = async (): Promise<NotificationPermission> => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    console.warn('🔔 Notifications not supported in this browser');
    return 'denied';
  }

  const currentPermission = Notification.permission;
  console.log('🔔 Current notification permission:', currentPermission);

  if (currentPermission === 'granted') {
    console.log('✅ Notification permission already granted');
    return 'granted';
  }

  if (currentPermission === 'denied') {
    console.log('🔔 Notification permission denied by user');
    console.log('💡 User can enable notifications in browser settings if desired');
    return 'denied';
  }

  console.log('🔔 Requesting notification permission...');
  try {
    const permission = await Notification.requestPermission();
    console.log('🔔 Permission result:', permission);
    
    if (permission === 'granted') {
      console.log('✅ Notification permission granted!');
    } else {
      console.log('🔔 Notification permission not granted');
      console.log('💡 User can enable notifications in browser settings if desired');
    }
    
    return permission;
  } catch (error) {
    console.error('❌ Error requesting notification permission:', error);
    return 'denied';
  }
};

// FCM Token management
export const getFCMToken = async (platform?: string): Promise<string | null> => {
  if (!messaging) {
    console.warn('Firebase Cloud Messaging not available');
    return null;
  }

  try {
    console.log('🔑 Getting FCM token for chat notifications...');
    console.log('📋 Using Firebase Project:', firebaseConfig.projectId);
    console.log('🌍 Environment:', isProduction ? 'PRODUCTION' : 'DEVELOPMENT');
    
    const permission = await requestNotificationPermission();
    if (permission !== 'granted') {
      console.log('🔔 Notification permission not granted');
      console.log('💡 User can enable notifications in browser settings if desired');
      return null;
    }
    
    const vapidKey = 'BD26dlPvE7w3Tr1TxnICUVVufiCavo7oAeelkiXmSaJeXAYpk2PPau4lQTPG8_XDcWRjRBLdfY1rHfZDq32a2IY';
    console.log('🔐 Using VAPID Key:', vapidKey.substring(0, 20) + '...');
    
    const token = await getToken(messaging, {
      vapidKey: vapidKey
    });
    
    if (token) {
      console.log('✅ FCM Token Generated Successfully!');
      console.log('🎯 Token (first 20 chars):', token.substring(0, 20) + '...');
      
      const storageKey = platform ? `fcmToken_${platform}` : 'fcmToken';
      localStorage.setItem(storageKey, token);
      console.log(`💾 FCM token stored with key: ${storageKey}`);
      
      return token;
    } else {
      console.log('No registration token available.');
      return null;
    }
  } catch (error: any) {
    console.error('An error occurred while retrieving token:', error);
    
    if (error?.code === 'messaging/permission-blocked') {
      console.warn('🔔 Notification permission blocked by user');
      console.log('💡 User needs to enable notifications in browser settings');
    }
    
    if (error?.code === 'messaging/permission-default') {
      console.warn('🔔 Notification permission not requested yet');
      console.log('💡 Need to request notification permission first');
    }
    
    return null;
  }
};

// FCM Message handling
export const setupFCMListener = (onMessageReceived: (payload: any) => void) => {
  if (!messaging) {
    console.warn('Firebase Cloud Messaging not available');
    return () => {};
  }

  const unsubscribe = onMessage(messaging, (payload) => {
    console.log('Message received:', payload);
    onMessageReceived(payload);
  });

  return unsubscribe;
};

// Custom token authentication
export const signInWithCustomToken = async (customToken: string) => {
  try {
    const result = await firebaseSignInWithCustomToken(auth, customToken);
    return result;
  } catch (error) {
    console.error('❌ Sign-in failed:', error);
    throw error;
  }
};

// Webchat user sign-in
export const signInWebchatUser = async (customToken: string): Promise<FirebaseUser> => {
  const result = await signInWithCustomToken(customToken);
  return result.user;
};

// Dashboard user sign-in
export const signInDashboardUser = async (customToken: string): Promise<FirebaseUser> => {
  const result = await signInWithCustomToken(customToken);
  return result.user;
};

// Anonymous sign-in
export const signInAnonymously = async (): Promise<FirebaseUser> => {
  const result = await firebaseSignInAnonymously(auth);
  return result.user;
};

export { messaging, isSafari, supportsFCM, supportsSafariFCM, safariVersion };
export default app;
