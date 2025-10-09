// Environment configuration

export const env = {
  // Development mode
  isDev: import.meta.env.DEV,
  
  // Production mode
  isProd: import.meta.env.PROD,
  
  // API base URL
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  
  // Logging
  enableDebugLogs: import.meta.env.DEV,
};