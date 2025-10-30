import { useCallback, useRef, useEffect } from 'react';

interface DebouncedFCMHandlerOptions {
  delay?: number;
  maxBatchSize?: number;
  onBatchProcessed?: (messages: any[]) => void;
}

/**
 * Hook for debouncing rapid FCM messages to improve performance
 * 
 * @param handler - Function to handle batched messages
 * @param options - Configuration options
 * @returns Debounced message handler function
 * 
 * @example
 * ```tsx
 * const handleMessages = useDebouncedFCMHandler((messages) => {
 *   setMessages(prev => [...prev, ...messages]);
 * }, { delay: 300, maxBatchSize: 10 });
 * 
 * // Use in FCM listener
 * useEffect(() => {
 *   const unsubscribe = onMessage(messaging, (payload) => {
 *     handleMessages(payload);
 *   });
 *   return unsubscribe;
 * }, [handleMessages]);
 * ```
 */
export const useDebouncedFCMHandler = (
  handler: (messages: any[]) => void,
  options: DebouncedFCMHandlerOptions = {}
) => {
  const { delay = 300, maxBatchSize = 10, onBatchProcessed } = options;
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pendingMessages = useRef<any[]>([]);
  const isProcessingRef = useRef(false);

  const processMessages = useCallback(() => {
    if (pendingMessages.current.length === 0 || isProcessingRef.current) {
      return;
    }

    isProcessingRef.current = true;
    const messagesToProcess = [...pendingMessages.current];
    pendingMessages.current = [];

    try {
      handler(messagesToProcess);
      onBatchProcessed?.(messagesToProcess);
      
      console.log(`📦 Processed ${messagesToProcess.length} FCM messages in batch`);
    } catch (error) {
      console.error('❌ Error processing FCM message batch:', error);
      // Re-add messages to queue for retry
      pendingMessages.current.unshift(...messagesToProcess);
    } finally {
      isProcessingRef.current = false;
    }
  }, [handler, onBatchProcessed]);

  const debouncedHandler = useCallback((message: any) => {
    // Add message to pending queue
    pendingMessages.current.push({
      ...message,
      receivedAt: Date.now()
    });

    // Check if we've hit the max batch size
    if (pendingMessages.current.length >= maxBatchSize) {
      // Clear existing timeout and process immediately
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      processMessages();
      return;
    }

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Set new timeout
    timeoutRef.current = setTimeout(() => {
      processMessages();
      timeoutRef.current = null;
    }, delay);
  }, [delay, maxBatchSize, processMessages]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Force process pending messages (useful for cleanup)
  const flushPending = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    processMessages();
  }, [processMessages]);

  // Get current pending count (useful for debugging)
  const getPendingCount = useCallback(() => {
    return pendingMessages.current.length;
  }, []);

  return {
    debouncedHandler,
    flushPending,
    getPendingCount
  };
};

/**
 * Hook for throttling FCM messages (alternative to debouncing)
 * 
 * @param handler - Function to handle messages
 * @param interval - Throttle interval in milliseconds
 * @returns Throttled message handler function
 */
export const useThrottledFCMHandler = (
  handler: (message: any) => void,
  interval: number = 1000
) => {
  const lastExecutedRef = useRef<number>(0);
  const lastMessageRef = useRef<any>(null);

  return useCallback((message: any) => {
    const now = Date.now();
    
    // Store the latest message
    lastMessageRef.current = message;
    
    // If enough time has passed, execute immediately
    if (now - lastExecutedRef.current >= interval) {
      handler(message);
      lastExecutedRef.current = now;
      lastMessageRef.current = null;
    } else {
      // Schedule execution for the remaining time
      const remainingTime = interval - (now - lastExecutedRef.current);
      setTimeout(() => {
        if (lastMessageRef.current) {
          handler(lastMessageRef.current);
          lastExecutedRef.current = Date.now();
          lastMessageRef.current = null;
        }
      }, remainingTime);
    }
  }, [handler, interval]);
};

export default useDebouncedFCMHandler;
