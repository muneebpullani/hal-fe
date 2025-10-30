import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { getStoredToken } from '../auth/auth';
import type { ApiResponse, ApiError } from '../../types/api';
import { CHAT_SNAPSHOT_ENDPOINTS } from './endpoints/chats';
import type { ChatSnapshotResponse } from '../../types/chat';
import { withRetry, isRateLimitError, extractRateLimitInfo, rateLimitTracker } from './rate-limiting';
import { showErrorToast, normalizeAPIError } from './error-handling';

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing: boolean = false;
  private refreshQueue: Array<{
    resolve: (value: any) => void;
    reject: (error: any) => void;
    config: any;
  }> = [];

  constructor() {
    // Allow timeout to be configured via environment variable
    const timeout = parseInt((import.meta as any).env?.VITE_API_TIMEOUT || '30000', 10);
    
    this.client = axios.create({
      baseURL: (import.meta as any).env?.VITE_API_BASE_URL || '/api',
      timeout: timeout, // Configurable timeout (default 30s)
      withCredentials: true, // Include cookies in all requests for refresh token support
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const token = getStoredToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Preserve custom headers (If-Match, Idempotency-Key, etc.)
        if (config.headers) {
          // Ensure headers are properly set
          Object.entries(config.headers).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
              config.headers![key] = value;
            }
          });
        }

        // Add request logging in development
        if ((import.meta as any).env?.DEV) {
          console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
          console.log('PAYLOAD:', JSON.stringify(config.data, null, 2));
          console.log('PARAMS:', config.params);
        }

        return config;
      },
      (error: AxiosError) => {
        console.error('❌ Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        // Add response logging in development
        if ((import.meta as any).env?.DEV) {
          console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, {
            status: response.status,
            data: response.data,
          });
        }

        return response;
      },
      async (error: AxiosError) => {
        const { response } = error;

        // Handle token expiration (401 Unauthorized)
        if (response?.status === 401 && error.config && !(error.config as any)._retry) {
          // Check if this is already a refresh request to avoid infinite loops
          if (error.config.url?.includes('/auth/dashboard/refresh')) {
            console.log('❌ Refresh token is invalid/expired, redirecting to login');
            localStorage.removeItem('auth_token');
            this.isRefreshing = false;
            window.location.href = '/login';
            return Promise.reject(error);
          }
          
          // Skip token refresh for certain endpoints that don't require authentication
          const skipRefreshEndpoints = ['/auth/dashboard/login', '/auth/signup', '/auth/dashboard/authenticate'];
          if (skipRefreshEndpoints.some(endpoint => error.config?.url?.includes(endpoint))) {
            console.log('ℹ️ Skipping token refresh for authentication endpoint:', error.config?.url);
            return Promise.reject(error);
          }
          
          // Prevent multiple simultaneous refresh attempts
          if (this.isRefreshing) {
            console.log('🔄 Token refresh already in progress, queuing request...');
            // Queue this request to be retried after refresh completes
            return new Promise((resolve, reject) => {
              this.refreshQueue.push({
                resolve,
                reject,
                config: error.config
              });
            });
          }
          
          // Check if we have a stored token before attempting refresh
          const storedToken = getStoredToken();
          if (!storedToken) {
            console.log('ℹ️ No stored token found, skipping refresh attempt');
            return Promise.reject(error);
          }
          
          try {
            console.log('🔄 Access token expired, attempting to refresh...');
            this.isRefreshing = true;
            
            // Mark this request as retried to avoid infinite loops
            (error.config as any)._retry = true;
            
            // Call refresh endpoint (refresh token is in HTTP-only cookie)
            const refreshResponse = await this.client.post('/auth/dashboard/refresh');
            
            if (refreshResponse.data.access_token) {
              // Update stored token
              const { setStoredToken } = await import('../auth/auth');
              setStoredToken(refreshResponse.data.access_token);
              
              // Update the failed request with new token
              error.config.headers.Authorization = `Bearer ${refreshResponse.data.access_token}`;
              
              console.log('✅ Token refreshed successfully, retrying request...');
              
              // Process queued requests
              this.processRefreshQueue(refreshResponse.data.access_token);
              
              this.isRefreshing = false;
              
              // Retry the original request
              return this.client.request(error.config);
            }
          } catch (refreshError: any) {
            console.error('❌ Token refresh failed:', refreshError);
            
            // Reject all queued requests
            this.rejectRefreshQueue(refreshError);
            
            this.isRefreshing = false;
            
            // If refresh fails with 401, the refresh token is expired/invalid
            if (refreshError.response?.status === 401) {
              console.log('🚨 Refresh token expired/invalid, clearing auth and redirecting to login');
              localStorage.removeItem('auth_token');
              // Clear any pending requests to prevent further loops
              this.client.defaults.headers.common['Authorization'] = '';
              window.location.href = '/login';
              return Promise.reject(new Error('Refresh token expired'));
            }
            
            // For other refresh errors, also redirect to login
            localStorage.removeItem('auth_token');
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        // Handle rate limiting
        if (response?.status === 429) {
          const rateLimitInfo = extractRateLimitInfo(response.headers as Record<string, string>)
          if (rateLimitInfo) {
            rateLimitTracker.update(error.config?.url || 'unknown', rateLimitInfo)
          }
          
          const retryAfter = response.headers['retry-after']
          const errorMessage = retryAfter 
            ? `Rate limit exceeded. Please wait ${retryAfter} seconds.`
            : 'Rate limit exceeded. Please slow down your requests.'
          
          const rateLimitError: any = new Error(errorMessage)
          rateLimitError.status = 429
          rateLimitError.error_code = 'RATE_LIMIT_EXCEEDED'
          rateLimitError.retry_after = retryAfter
          rateLimitError.response = response
          
          return Promise.reject(rateLimitError)
        }

        // Handle authentication errors
        if (response?.status === 401) {
          console.warn('🚨 401 Unauthorized response received:', {
            url: error.config?.url,
            method: error.config?.method,
            status: response.status,
            data: response.data
          });
          
          // Only auto-logout if this is not an auth-related endpoint
          const isAuthEndpoint = error.config?.url?.includes('/auth/');
          if (!isAuthEndpoint) {
            console.log('🔄 Non-auth endpoint returned 401, clearing token and redirecting to login');
            localStorage.removeItem('auth_token');
            // Use a more gentle approach to avoid infinite loops
            setTimeout(() => {
              window.location.href = '/login';
            }, 100);
          } else {
            console.log('🔐 Auth endpoint returned 401, letting AuthContext handle it');
          }
          
          return Promise.reject(new Error('Authentication failed'));
        }

        // Handle tenant errors
        if (response?.status === 403) {
          return Promise.reject(new Error('Access denied'));
        }

        // Handle network errors
        if (!response) {
          // Check if it's a timeout error
          if (error.code === 'ECONNABORTED' && error.message.includes('timeout')) {
            const timeoutMs = error.config?.timeout || 'unknown';
            return Promise.reject(new Error(`Request timed out after ${timeoutMs}ms. Please try again or check your connection.`));
          }
          return Promise.reject(new Error('Network error - please check your connection'));
        }

        // Enhanced error handling for structured API errors
        const backendData: any = response.data || {};
        const errorMessage = backendData.detail || backendData.message || 'An error occurred';

        console.error('❌ API Error:', {
          status: response.status,
          message: errorMessage,
          error_code: backendData.error_code,
          data: response.data,
        });

        // Re-throw with richer context including structured error data
        const richError: any = new Error(errorMessage);
        richError.status = response.status;
        richError.response = { 
          data: backendData, 
          status: response.status,
          headers: response.headers 
        };
        richError.error_code = backendData.error_code;
        richError.field = backendData.field;
        richError.retry_after = backendData.retry_after;
        richError.current_version = backendData.current_version;
        richError.expected_version = backendData.expected_version;
        
        return Promise.reject(richError);
      }
    );
  }



  // Generic request methods with retry support
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return withRetry(async () => {
      const response = await this.client.get<T>(url, config);
      return response.data;
    });
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return withRetry(async () => {
      const response = await this.client.post<T>(url, data, config);
      return response.data;
    });
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return withRetry(async () => {
      const response = await this.client.put<T>(url, data, config);
      return response.data;
    });
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return withRetry(async () => {
      const response = await this.client.patch<T>(url, data, config);
      return response.data;
    });
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return withRetry(async () => {
      const response = await this.client.delete<T>(url, config);
      return response.data;
    });
  }

  // Method to clear refresh state (useful for logout)
  public clearRefreshState(): void {
    this.isRefreshing = false;
    this.refreshQueue = [];
  }

  // Process queued requests after successful token refresh
  private processRefreshQueue(newToken: string): void {
    console.log(`🔄 Processing ${this.refreshQueue.length} queued requests...`);
    
    this.refreshQueue.forEach(({ resolve, config }) => {
      // Update the request with the new token
      config.headers.Authorization = `Bearer ${newToken}`;
      
      // Retry the request
      this.client.request(config)
        .then(resolve)
        .catch((error) => {
          console.error('❌ Queued request failed:', error);
          resolve(Promise.reject(error));
        });
    });
    
    // Clear the queue
    this.refreshQueue = [];
  }

  // Reject all queued requests when refresh fails
  private rejectRefreshQueue(error: any): void {
    console.log(`❌ Rejecting ${this.refreshQueue.length} queued requests...`);
    
    this.refreshQueue.forEach(({ reject }) => {
      reject(error);
    });
    
    // Clear the queue
    this.refreshQueue = [];
  }

}

export const apiClient = new ApiClient();

export async function fetchChatSnapshots(params: Record<string, any>): Promise<ChatSnapshotResponse> {
  const query = new URLSearchParams(params).toString();
  return await apiClient.get<ChatSnapshotResponse>(`${CHAT_SNAPSHOT_ENDPOINTS.LIST()}?${query}`);
}

export async function fetchChatHistory(chatId: string, params: Record<string, any> = {}): Promise<any> {
  const query = new URLSearchParams(params).toString();
  const url = query ? `${CHAT_SNAPSHOT_ENDPOINTS.HISTORY(chatId)}?${query}` : CHAT_SNAPSHOT_ENDPOINTS.HISTORY(chatId);
  return await apiClient.get(url);
} 