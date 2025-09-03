export const config = {
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
    timeout: 10000,
  },
  app: {
    name: 'Multi-Platform Chat Manager',
    version: '1.0.0',
    environment: import.meta.env.MODE,
    isDevelopment: import.meta.env.DEV,
    isProduction: import.meta.env.PROD,
  },
  features: {
    aiAgents: import.meta.env.VITE_ENABLE_AI_AGENTS === 'true',
    analytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
    realTimeChat: import.meta.env.VITE_ENABLE_REALTIME_CHAT === 'true',
  },
  platforms: {
    whatsapp: {
      enabled: import.meta.env.VITE_ENABLE_WHATSAPP === 'true',
      apiVersion: import.meta.env.VITE_WHATSAPP_API_VERSION || 'v17.0',
    },
    instagram: {
      enabled: import.meta.env.VITE_ENABLE_INSTAGRAM === 'true',
      apiVersion: import.meta.env.VITE_INSTAGRAM_API_VERSION || 'v18.0',
    },
    telegram: {
      enabled: import.meta.env.VITE_ENABLE_TELEGRAM === 'true',
    },
  },
} as const;

export type Config = typeof config; 