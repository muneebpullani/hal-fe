/**
 * Error Tracking and Reporting Utilities
 * 
 * Provides centralized error tracking for FCM-related issues
 */

export interface ErrorContext {
  component?: string;
  action?: string;
  userId?: string;
  sessionId?: string;
  platform?: string;
  timestamp?: number;
  userAgent?: string;
  url?: string;
}

export interface FCMError extends Error {
  code?: string;
  context?: ErrorContext;
  severity?: 'low' | 'medium' | 'high' | 'critical';
}

export class ErrorTracker {
  private static instance: ErrorTracker;
  private errorQueue: FCMError[] = [];
  private maxQueueSize = 50;

  static getInstance(): ErrorTracker {
    if (!ErrorTracker.instance) {
      ErrorTracker.instance = new ErrorTracker();
    }
    return ErrorTracker.instance;
  }

  /**
   * Track an FCM error with context
   */
  trackError(error: Error, context: ErrorContext = {}): void {
    const fcmError: FCMError = {
      ...error,
      context: {
        ...context,
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href
      },
      severity: this.determineSeverity(error, context)
    };

    console.error('🚨 FCM Error Tracked:', fcmError);

    // Add to queue
    this.errorQueue.push(fcmError);
    
    // Maintain queue size
    if (this.errorQueue.length > this.maxQueueSize) {
      this.errorQueue.shift();
    }

    // Report to external service in production
    if (process.env.NODE_ENV === 'production') {
      this.reportToExternalService(fcmError);
    }
  }

  /**
   * Determine error severity based on error type and context
   */
  private determineSeverity(error: Error, context: ErrorContext): FCMError['severity'] {
    const errorMessage = error.message.toLowerCase();

    // Critical errors that break core functionality
    if (errorMessage.includes('notifications_not_supported') ||
        errorMessage.includes('service_worker_not_supported') ||
        errorMessage.includes('firebase_config')) {
      return 'critical';
    }

    // High severity errors that affect user experience
    if (errorMessage.includes('permission_denied') ||
        errorMessage.includes('token_generation_failed') ||
        errorMessage.includes('token_registration_failed')) {
      return 'high';
    }

    // Medium severity errors that might affect some features
    if (errorMessage.includes('network') ||
        errorMessage.includes('timeout') ||
        errorMessage.includes('connection')) {
      return 'medium';
    }

    // Low severity errors that don't significantly impact functionality
    return 'low';
  }

  /**
   * Report error to external service (Sentry, LogRocket, etc.)
   */
  private reportToExternalService(error: FCMError): void {
    try {
      // Example: Sentry integration
      // Sentry.captureException(error, {
      //   tags: {
      //     component: error.context?.component,
      //     platform: error.context?.platform,
      //     severity: error.severity
      //   },
      //   extra: error.context
      // });

      // Example: Custom analytics
      // analytics.track('fcm_error', {
      //   error_code: error.code,
      //   error_message: error.message,
      //   severity: error.severity,
      //   context: error.context
      // });

      console.log('📊 Error reported to external service:', {
        error: error.message,
        severity: error.severity,
        context: error.context
      });
    } catch (reportingError) {
      console.error('❌ Failed to report error to external service:', reportingError);
    }
  }

  /**
   * Get recent errors for debugging
   */
  getRecentErrors(limit: number = 10): FCMError[] {
    return this.errorQueue.slice(-limit);
  }

  /**
   * Get errors by severity
   */
  getErrorsBySeverity(severity: FCMError['severity']): FCMError[] {
    return this.errorQueue.filter(error => error.severity === severity);
  }

  /**
   * Clear error queue
   */
  clearErrors(): void {
    this.errorQueue = [];
  }

  /**
   * Get error statistics
   */
  getErrorStats(): {
    total: number;
    bySeverity: Record<string, number>;
    recentCount: number;
  } {
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);
    
    const recentErrors = this.errorQueue.filter(
      error => (error.context?.timestamp || 0) > oneHourAgo
    );

    const bySeverity = this.errorQueue.reduce((acc, error) => {
      const severity = error.severity || 'low';
      acc[severity] = (acc[severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total: this.errorQueue.length,
      bySeverity,
      recentCount: recentErrors.length
    };
  }
}

// Convenience functions
export const trackFCMError = (error: Error, context: ErrorContext = {}) => {
  ErrorTracker.getInstance().trackError(error, context);
};

export const getFCMErrorStats = () => {
  return ErrorTracker.getInstance().getErrorStats();
};

export const getRecentFCMErrors = (limit: number = 10) => {
  return ErrorTracker.getInstance().getRecentErrors(limit);
};

// Make it available globally in development
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  (window as any).fcmErrorTracker = ErrorTracker.getInstance();
  console.log('🛠️ FCM Error Tracker available at window.fcmErrorTracker');
}

