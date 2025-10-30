/**
 * FCM Event Dispatcher
 * 
 * Smart dispatcher with:
 * - Event validation
 * - Payload enrichment
 * - Wildcard support
 * - Event logging
 * - Analytics tracking
 */

import { 
  isValidFCMEvent, 
  extractPlatform, 
  extractFeature, 
  extractAction,
  matchesWildcard 
} from '~/constants/fcm/events';
import type { FCMPayload, FCMEventMetadata, EnrichedFCMPayload } from '~/types/fcm/payloads';

interface EventLogEntry {
  eventType: string;
  payload: any;
  timestamp: string;
  platform: string;
  feature: string;
  action: string;
}

interface DispatcherOptions {
  maxLogSize?: number;
  enableDebugLog?: boolean;
  enableAnalytics?: boolean;
}

class FCMEventDispatcher {
  private eventLog: EventLogEntry[] = [];
  private readonly maxLogSize: number;
  private readonly enableDebugLog: boolean;
  private readonly enableAnalytics: boolean;

  constructor(options: DispatcherOptions = {}) {
    this.maxLogSize = options.maxLogSize || 100;
    this.enableDebugLog = options.enableDebugLog !== false; // Default true
    this.enableAnalytics = options.enableAnalytics || false;
  }

  /**
   * Dispatch FCM event with validation and enrichment
   */
  dispatch<T extends FCMPayload = FCMPayload>(
    eventType: string, 
    payload: T
  ): void {
    // Validate event type
    if (!isValidFCMEvent(eventType)) {
      console.warn(`[FCM Dispatcher] Unknown event type: ${eventType}`);
    }

    // Extract metadata
    const platform = extractPlatform(eventType);
    const feature = extractFeature(eventType);
    const action = extractAction(eventType);

    // Enrich payload with metadata
    const enrichedPayload: EnrichedFCMPayload<T> = {
      ...payload,
      _eventType: eventType,
      _platform: platform,
      _feature: feature,
      _action: action,
      _dispatchedAt: new Date().toISOString(),
    };

    // Log event
    this.logEvent(eventType, enrichedPayload, platform, feature, action);

    // Dispatch to specific listeners
    this.dispatchToListeners(eventType, enrichedPayload);

    // Dispatch to wildcard listeners
    this.dispatchToWildcards(eventType, enrichedPayload, platform, feature);

    // Track analytics
    if (this.enableAnalytics) {
      this.trackAnalytics(eventType, enrichedPayload);
    }
  }

  /**
   * Dispatch to specific event listeners
   */
  private dispatchToListeners(eventType: string, payload: any): void {
    const event = new CustomEvent(eventType, {
      detail: payload,
      bubbles: false,
      cancelable: false,
    });

    window.dispatchEvent(event);
  }

  /**
   * Dispatch to wildcard listeners
   */
  private dispatchToWildcards(
    eventType: string, 
    payload: any,
    platform: string,
    feature: string
  ): void {
    // Platform wildcard: fcm:webchat:*
    const platformWildcard = `fcm:${platform}:*`;
    this.dispatchWildcard(platformWildcard, eventType, payload);

    // Feature wildcard: fcm:webchat:message:*
    const featureWildcard = `fcm:${platform}:${feature}:*`;
    this.dispatchWildcard(featureWildcard, eventType, payload);

    // Global wildcard: fcm:*
    this.dispatchWildcard('fcm:*', eventType, payload);
  }

  /**
   * Dispatch wildcard event
   */
  private dispatchWildcard(wildcardPattern: string, originalEventType: string, payload: any): void {
    const event = new CustomEvent(wildcardPattern, {
      detail: {
        originalEventType,
        ...payload,
      },
      bubbles: false,
      cancelable: false,
    });

    window.dispatchEvent(event);
  }

  /**
   * Log event for debugging
   */
  private logEvent(
    eventType: string,
    payload: any,
    platform: string,
    feature: string,
    action: string
  ): void {
    const logEntry: EventLogEntry = {
      eventType,
      payload,
      timestamp: new Date().toISOString(),
      platform,
      feature,
      action,
    };

    // Add to log
    this.eventLog.push(logEntry);

    // Keep log size manageable
    if (this.eventLog.length > this.maxLogSize) {
      this.eventLog.shift();
    }

    // Debug console log
    if (this.enableDebugLog) {
      console.log(
        `%c📡 FCM Event%c ${eventType}`,
        'color: #3b82f6; font-weight: bold',
        'color: #6b7280',
        {
          platform,
          feature,
          action,
          payload,
        }
      );
    }
  }

  /**
   * Track event for analytics
   */
  private trackAnalytics(eventType: string, payload: any): void {
    // Integration with your analytics service
    // Example: window.analytics?.track(eventType, payload);
    if (typeof window !== 'undefined' && (window as any).analytics) {
      (window as any).analytics.track(`FCM: ${eventType}`, {
        platform: payload._platform,
        feature: payload._feature,
        action: payload._action,
        timestamp: payload._dispatchedAt,
      });
    }
  }

  /**
   * Get event history (for debugging)
   */
  getEventLog(filter?: {
    platform?: string;
    feature?: string;
    action?: string;
    since?: string;
  }): EventLogEntry[] {
    let filtered = [...this.eventLog];

    if (filter) {
      if (filter.platform) {
        filtered = filtered.filter(entry => entry.platform === filter.platform);
      }
      if (filter.feature) {
        filtered = filtered.filter(entry => entry.feature === filter.feature);
      }
      if (filter.action) {
        filtered = filtered.filter(entry => entry.action === filter.action);
      }
      if (filter.since) {
        filtered = filtered.filter(entry => entry.timestamp >= filter.since);
      }
    }

    return filtered;
  }

  /**
   * Get event statistics
   */
  getEventStats(): {
    total: number;
    byPlatform: Record<string, number>;
    byFeature: Record<string, number>;
    byAction: Record<string, number>;
  } {
    const stats = {
      total: this.eventLog.length,
      byPlatform: {} as Record<string, number>,
      byFeature: {} as Record<string, number>,
      byAction: {} as Record<string, number>,
    };

    this.eventLog.forEach(entry => {
      // Count by platform
      stats.byPlatform[entry.platform] = (stats.byPlatform[entry.platform] || 0) + 1;
      
      // Count by feature
      stats.byFeature[entry.feature] = (stats.byFeature[entry.feature] || 0) + 1;
      
      // Count by action
      stats.byAction[entry.action] = (stats.byAction[entry.action] || 0) + 1;
    });

    return stats;
  }

  /**
   * Clear event log
   */
  clearEventLog(): void {
    this.eventLog = [];
    if (this.enableDebugLog) {
      console.log('%c📡 FCM Event Log Cleared', 'color: #3b82f6; font-weight: bold');
    }
  }

  /**
   * Export event log as JSON
   */
  exportEventLog(): string {
    return JSON.stringify(this.eventLog, null, 2);
  }
}

// Singleton instance
export const fcmDispatcher = new FCMEventDispatcher({
  maxLogSize: 100,
  enableDebugLog: process.env.NODE_ENV === 'development',
  enableAnalytics: false, // Enable when analytics is configured
});

/**
 * Convenience function for dispatching events
 */
export function dispatchFCMEvent<T extends FCMPayload = FCMPayload>(
  eventType: string, 
  payload: T
): void {
  fcmDispatcher.dispatch(eventType, payload);
}

/**
 * Export dispatcher class for testing/custom instances
 */
export { FCMEventDispatcher };

/**
 * Debug helpers (available in console)
 */
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  (window as any).fcmDebug = {
    getEventLog: (filter?: any) => fcmDispatcher.getEventLog(filter),
    getEventStats: () => fcmDispatcher.getEventStats(),
    clearEventLog: () => fcmDispatcher.clearEventLog(),
    exportEventLog: () => fcmDispatcher.exportEventLog(),
  };
  
  console.log(
    '%c📡 FCM Debug%c Available at window.fcmDebug',
    'color: #3b82f6; font-weight: bold',
    'color: #6b7280'
  );
}

export default fcmDispatcher;

