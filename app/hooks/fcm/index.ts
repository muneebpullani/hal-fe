/**
 * FCM Hooks Export
 * 
 * New unified event system + existing token management
 */

// New unified event hooks
export * from './useFCMEvent';
export * from './useFCMEvents';
export * from './useFCMPlatform';
export * from './useFCMFeature';

// Existing token management hooks (kept)
export * from './useFCMToken';
export * from './useFCMTokenRefresh';
export * from './useFCMCleanup';
export * from './useFCMLifecycle';
export * from './useDebouncedFCM';

// Platform-specific hooks (deprecated - use useFCMEvent instead)
// export * from './useWebchatFCM';     // ⚠️ To be removed
// export * from './useMonitorFCM';     // ⚠️ To be removed
// usePlaygroundFCM has been removed - use useFCMEvent with FCM_EVENTS.PLAYGROUND.* instead
