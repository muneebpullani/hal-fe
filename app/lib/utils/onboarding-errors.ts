// Utility functions for handling onboarding API errors

export interface OnboardingError {
  status: number;
  message: string;
  code?: string;
}

export function handleOnboardingError(error: any): OnboardingError {
  const status = error.response?.status || error.status || 500;
  const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
  
  return {
    status,
    message,
    code: error.response?.data?.code
  };
}

export function getOnboardingErrorMessage(error: OnboardingError): string {
  switch (error.status) {
    case 400:
      return 'Invalid request. Please check your input and try again.';
    case 401:
      return 'Your session has expired. Please log in again.';
    case 403:
      return 'Access denied. Please contact your administrator.';
    case 404:
      return 'Onboarding not found. Please contact support.';
    case 409:
      return 'This step has already been completed or is not available.';
    case 500:
      return 'Server error. Please try again later.';
    default:
      return error.message || 'An unexpected error occurred. Please try again.';
  }
}

export function shouldRetryOnboardingRequest(error: OnboardingError): boolean {
  // Don't retry on client errors (4xx) except 408 (timeout)
  if (error.status >= 400 && error.status < 500 && error.status !== 408) {
    return false;
  }
  
  // Retry on server errors (5xx) and network errors
  return error.status >= 500 || error.status === 0;
}

