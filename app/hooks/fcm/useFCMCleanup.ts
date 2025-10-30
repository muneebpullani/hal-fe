import { useCallback } from 'react';
import { deleteToken } from 'firebase/messaging';
import { messaging } from '~/lib/firebase';
import { apiClient } from '~/lib/api/client';
import { trackFCMError } from '~/utils/errorTracker';

interface FCMCleanupOptions {
  fcmToken?: string | null;
  platform?: string;
  userId?: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

/**
 * Hook for cleaning up FCM tokens on logout
 * 
 * @param options - Configuration options for cleanup
 * @returns Object with cleanup function
 * 
 * @example
 * ```tsx
 * const { cleanupFCM } = useFCMCleanup({
 *   fcmToken: fcmToken,
 *   platform: 'unified',
 *   onSuccess: () => console.log('FCM cleanup successful'),
 *   onError: (error) => console.error('FCM cleanup failed:', error)
 * });
 * 
 * const handleLogout = async () => {
 *   await cleanupFCM();
 *   // ... other logout logic
 * };
 * ```
 */
export const useFCMCleanup = (options: FCMCleanupOptions = {}) => {
  const {
    fcmToken,
    platform = 'unified',
    userId,
    onSuccess,
    onError
  } = options;

  const cleanupFCM = useCallback(async (): Promise<boolean> => {
    try {
      console.log('🧹 Starting FCM cleanup...');
      
      let cleanupSteps = [];
      let success = true;

      // Step 1: Delete Firebase token
      if (messaging && fcmToken) {
        try {
          await deleteToken(messaging);
          cleanupSteps.push('✅ Firebase token deleted');
          console.log('✅ Firebase token deleted successfully');
        } catch (error: any) {
          console.warn('⚠️ Failed to delete Firebase token:', error);
          cleanupSteps.push('⚠️ Firebase token deletion failed');
          // Don't fail the entire cleanup for this
        }
      } else {
        cleanupSteps.push('⏭️ No Firebase token to delete');
      }

      // Step 2: Unregister from backend
      if (fcmToken) {
        try {
          await apiClient.post('/auth/dashboard/unregister-fcm', {
            fcm_token: fcmToken,
            platform: platform,
            device_info: {
              userAgent: navigator.userAgent,
              platform: 'web',
              timestamp: new Date().toISOString(),
              deviceId: localStorage.getItem('device_id'),
              userId: userId
            }
          });

          cleanupSteps.push('✅ Backend unregistration successful');
          console.log('✅ Backend FCM unregistration successful');
        } catch (error: any) {
          console.error('❌ Backend FCM unregistration failed:', error);
          cleanupSteps.push('❌ Backend unregistration failed');
          success = false;
        }
      } else {
        cleanupSteps.push('⏭️ No FCM token to unregister from backend');
      }

      // Step 3: Clear local storage
      const storageKeys = [
        'fcm_token',
        'fcmToken_dashboard',
        'fcmToken_webchat', 
        'fcmToken_playground',
        'fcmToken_unified',
        'device_id'
      ];

      let clearedKeys = 0;
      storageKeys.forEach(key => {
        if (localStorage.getItem(key)) {
          localStorage.removeItem(key);
          clearedKeys++;
        }
      });

      if (clearedKeys > 0) {
        cleanupSteps.push(`✅ Cleared ${clearedKeys} localStorage keys`);
        console.log(`✅ Cleared ${clearedKeys} localStorage keys`);
      } else {
        cleanupSteps.push('⏭️ No localStorage keys to clear');
      }

      // Step 4: Clear session storage
      const sessionKeys = [
        'fcm_session',
        'fcm_platform',
        'fcm_user_id'
      ];

      let clearedSessionKeys = 0;
      sessionKeys.forEach(key => {
        if (sessionStorage.getItem(key)) {
          sessionStorage.removeItem(key);
          clearedSessionKeys++;
        }
      });

      if (clearedSessionKeys > 0) {
        cleanupSteps.push(`✅ Cleared ${clearedSessionKeys} sessionStorage keys`);
        console.log(`✅ Cleared ${clearedSessionKeys} sessionStorage keys`);
      }

      // Log cleanup summary
      console.log('🧹 FCM cleanup completed:', cleanupSteps.join(', '));
      
      if (success) {
        onSuccess?.();
      } else {
        const error = new Error('FCM cleanup completed with errors');
        onError?.(error);
      }

      return success;

    } catch (error: any) {
      console.error('❌ FCM cleanup failed:', error);
      trackFCMError(error, {
        context: 'FCM_CLEANUP',
        platform,
        userId,
        fcmToken: fcmToken ? 'present' : 'missing'
      });
      
      onError?.(error);
      return false;
    }
  }, [fcmToken, platform, userId, onSuccess, onError]);

  return {
    cleanupFCM
  };
};

export default useFCMCleanup;
