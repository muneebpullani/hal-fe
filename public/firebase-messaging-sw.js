// Firebase messaging service worker for FCM
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

// Production environment detection
const isProduction = self.location.protocol === 'https:' && !self.location.hostname.includes('localhost');

// Safari detection in service worker
const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

// Firebase configuration for hal-ai-30790 project
const firebaseConfig = {
  apiKey: "AIzaSyD7u_6TWovErLpT3VABAKxsnumHDOQFRFo",
  authDomain: "hal-ai-30790.firebaseapp.com",
  projectId: "hal-ai-30790",
  messagingSenderId: "304585171966",
  appId: "1:304585171966:web:d76e99af6786c81bce16af",
  measurementId: "G-CHSQNSS1DB"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Retrieve Firebase messaging instance
const messaging = firebase.messaging();

// Configuration for different routes
const ROUTE_CONFIG = {
  '/webchat': {
    icon: '/logos/logo.svg',
    badge: '/logos/logo.svg',
    title: 'Web Chat',
    color: '#3b82f6'
  },
  '/chat': {
    icon: '/logos/logo.svg',
    badge: '/logos/logo.svg',
    title: 'Web Chat',
    color: '#3b82f6'
  },
  '/playground': {
    icon: '/logos/logo.svg',
    badge: '/logos/logo.svg',
    title: 'AI Playground',
    color: '#10b981'
  },
  '/chat-playground': {
    icon: '/logos/logo.svg',
    badge: '/logos/logo.svg',
    title: 'AI Playground',
    color: '#10b981'
  },
  '/dashboard': {
    icon: '/logos/logo.svg',
    badge: '/logos/logo.svg',
    title: 'Dashboard',
    color: '#8b5cf6'
  }
};

// Log service worker initialization
console.log('🔥 Service Worker initialized:', {
  environment: isProduction ? 'PRODUCTION' : 'DEVELOPMENT',
  protocol: self.location.protocol,
  hostname: self.location.hostname,
  isSecureContext: self.isSecureContext,
  browser: isSafari ? 'Safari' : 'Other',
  userAgent: navigator.userAgent,
  routeConfig: Object.keys(ROUTE_CONFIG)
});

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('📨 Received background message:', payload);
  
  const { route = '/', title, body, chatId, channelType, agentId, platform } = payload.data || {};
  const config = ROUTE_CONFIG[route] || ROUTE_CONFIG['/dashboard'];
  
  // Build URL with search parameters
  const params = new URLSearchParams();
  if (chatId) params.set('chatId', chatId);
  if (channelType) params.set('channel', channelType);
  if (agentId) params.set('agentId', agentId);
  if (platform) params.set('platform', platform);
  
  const url = `${self.location.origin}${route}${params.toString() ? '?' + params.toString() : ''}`;
  
  const notificationTitle = title || config.title || 'New Message';
  const notificationBody = body || 'You have a new message';
  
  // Safari-specific notification options
  const notificationOptions = {
    body: notificationBody,
    icon: config.icon || '/logos/logo.svg',
    badge: config.badge || '/logos/logo.svg',
    tag: `${route}-${chatId || agentId || Date.now()}`,
    data: { 
      url, 
      route, 
      chatId, 
      channelType, 
      agentId, 
      platform,
      timestamp: Date.now()
    },
    requireInteraction: isSafari ? false : true,
    actions: isSafari ? [] : [
      {
        action: 'open',
        title: 'Open'
      },
      {
        action: 'dismiss',
        title: 'Dismiss'
      }
    ],
    silent: false,
    renotify: true,
    vibrate: [200, 100, 200]
  };

  // Enhanced logging for production debugging
  if (isProduction) {
    console.log('🚨 Production Background Message:', {
      payload: payload,
      route: route,
      url: url,
      notificationTitle: notificationTitle,
      notificationOptions: notificationOptions,
      browser: isSafari ? 'Safari' : 'Other',
      timestamp: new Date().toISOString()
    });
  }
  
  // Safari-specific logging
  if (isSafari) {
    console.log('🍎 Safari: Background message received:', {
      route: route,
      title: notificationTitle,
      body: notificationOptions.body,
      url: url,
      hasActions: notificationOptions.actions.length > 0,
      requireInteraction: notificationOptions.requireInteraction
    });
  }

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('🖱️ Notification clicked:', event);
  
  // Safari-specific logging
  if (isSafari) {
    console.log('🍎 Safari: Notification clicked:', {
      action: event.action,
      notificationTag: event.notification.tag,
      notificationTitle: event.notification.title,
      notificationData: event.notification.data
    });
  }
  
  event.notification.close();
  
  if (event.action === 'dismiss') {
    console.log('🚫 Notification dismissed');
    return;
  }
  
  // Get URL from notification data
  const urlToOpen = event.notification.data?.url || '/dashboard';
  
  console.log('🧭 Opening URL:', urlToOpen);
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Try to focus existing window with same route
        for (const client of clientList) {
          const clientUrl = new URL(client.url);
          const targetUrl = new URL(urlToOpen);
          
          // Check if client is on the same base route
          if (clientUrl.pathname === targetUrl.pathname && 'focus' in client) {
            console.log('📍 Focusing existing window:', clientUrl.pathname);
            
            // Update URL with new params if different
            if (clientUrl.search !== targetUrl.search) {
              console.log('🔄 Updating URL params:', targetUrl.search);
              client.navigate(urlToOpen);
            }
            
            return client.focus();
          }
        }
        
        // Open new window if no match found
        console.log('🆕 Opening new window:', urlToOpen);
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
      .catch((error) => {
        console.error('❌ Error handling notification click:', error);
        
        // Fallback: try to open window anyway
        if (clients.openWindow) {
          return clients.openWindow(urlToOpen);
        }
      })
  );
});

// Handle service worker errors
self.addEventListener('error', (event) => {
  console.error('🚨 Service Worker Error:', event.error);
  
  // Safari-specific error logging
  if (isSafari) {
    console.error('🍎 Safari Service Worker Error:', {
      error: event.error,
      message: event.error?.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno
    });
  }
  
  if (isProduction) {
    console.error('🚨 Production Service Worker Error Details:', {
      error: event.error,
      message: event.error?.message,
      stack: event.error?.stack,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      browser: isSafari ? 'Safari' : 'Other',
      timestamp: new Date().toISOString()
    });
  }
});

// Handle unhandled promise rejections
self.addEventListener('unhandledrejection', (event) => {
  console.error('🚨 Service Worker Unhandled Rejection:', event.reason);
  
  // Safari-specific rejection logging
  if (isSafari) {
    console.error('🍎 Safari Service Worker Rejection:', {
      reason: event.reason,
      promise: event.promise
    });
  }
  
  if (isProduction) {
    console.error('🚨 Production Service Worker Rejection Details:', {
      reason: event.reason,
      promise: event.promise,
      browser: isSafari ? 'Safari' : 'Other',
      timestamp: new Date().toISOString()
    });
  }
});