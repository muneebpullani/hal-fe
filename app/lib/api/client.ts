import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { getStoredToken } from '../auth/auth';
import type { ApiResponse, ApiError } from '../../types/api';
import { CHAT_SNAPSHOT_ENDPOINTS } from './endpoints/chats';
import type { ChatSnapshotResponse } from '../../types/chat';
import { withRetry, isRateLimitError, extractRateLimitInfo, rateLimitTracker } from './rate-limiting';
import { showErrorToast, normalizeAPIError } from './error-handling';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = getStoredToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Add tenant ID if available
        const tenantId = this.getTenantId();
        if (tenantId) {
          config.headers['X-Tenant-ID'] = tenantId;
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
        if (import.meta.env.DEV) {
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
        if (import.meta.env.DEV) {
          console.log(`✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, {
            status: response.status,
            data: response.data,
          });
        }

        return response;
      },
      (error: AxiosError) => {
        const { response } = error;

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
          return Promise.reject(new Error('Network error'));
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

  private getTenantId(): string | null {
    // This will be replaced with tenant context later
    return localStorage.getItem('current_tenant_id');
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

}

export const apiClient = new ApiClient();

export async function fetchChatSnapshots(params: Record<string, any>): Promise<ChatSnapshotResponse> {
  const query = new URLSearchParams(params).toString();
  return await apiClient.get<ChatSnapshotResponse>(`${CHAT_SNAPSHOT_ENDPOINTS.LIST()}?${query}`);
} 