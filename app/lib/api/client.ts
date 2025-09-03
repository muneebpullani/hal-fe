import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { getStoredToken } from '../auth/auth';
import type { ApiResponse, ApiError } from '../../types/api';
import { CHAT_SNAPSHOT_ENDPOINTS } from './endpoints/chats';
import type { ChatSnapshotResponse } from '../../types/chat';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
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

        // Add request logging in development
        if (import.meta.env.DEV) {
          console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, {
            data: config.data,
            params: config.params,
          });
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

        // Prefer backend-provided detail/message when available
        const backendData: any = response.data || {};
        const detailMessage: string | undefined = backendData.detail || backendData.message;
        const errorMessage = detailMessage || 'An error occurred';

        console.error('❌ API Error:', {
          status: response.status,
          message: errorMessage,
          data: response.data,
        });

        // Re-throw with richer context so callers can branch on status/message
        const richError: any = new Error(errorMessage);
        richError.status = response.status;
        richError.response = { data: backendData, status: response.status };
        return Promise.reject(richError);
      }
    );
  }

  private getTenantId(): string | null {
    // This will be replaced with tenant context later
    return localStorage.getItem('current_tenant_id');
  }

  // Generic request methods
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    // In development, return mock data for certain endpoints
    if (import.meta.env.DEV && this.shouldUseMockData(url)) {
      return this.getMockData<T>(url);
    }

    const response = await this.client.get<ApiResponse<T>>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.post<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.put<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.patch<ApiResponse<T>>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    const response = await this.client.delete<ApiResponse<T>>(url, config);
    return response.data;
  }

  private shouldUseMockData(url: string): boolean {
    const mockEndpoints = [
      '/api/tenants',
      '/api/auth/me',
      '/api/tenants/1',
      '/api/tenants/1/chats',
      '/api/tenants/1/platforms',
      '/api/tenants/1/ai/agents',
    ];
    return mockEndpoints.some(endpoint => url.includes(endpoint));
  }

  private getMockData<T>(url: string): Promise<ApiResponse<T>> {
    // Simulate network delay
    return new Promise((resolve) => {
      setTimeout(() => {
        if (url.includes('/api/tenants') && !url.includes('/')) {
          // Mock tenants list
          resolve({
            data: [
              {
                id: '1',
                name: 'Acme Corporation',
                slug: 'acme-corp',
                domain: 'acme.com',
                settings: {
                  timezone: 'UTC',
                  language: 'en',
                  notifications: {
                    email: true,
                    push: true,
                    sms: false,
                  },
                  branding: {
                    primaryColor: '#3B82F6',
                    secondaryColor: '#1F2937',
                    companyName: 'Acme Corporation',
                  },
                  features: {
                    aiAgents: true,
                    analytics: true,
                    multiPlatform: true,
                    customIntegrations: false,
                  },
                },
                subscription: {
                  plan: 'professional',
                  status: 'active',
                  currentPeriodStart: '2024-01-01T00:00:00Z',
                  currentPeriodEnd: '2024-12-31T23:59:59Z',
                  cancelAtPeriodEnd: false,
                },
                createdAt: '2024-01-01T00:00:00Z',
                updatedAt: '2024-01-01T00:00:00Z',
              },
              {
                id: '2',
                name: 'Tech Startup',
                slug: 'tech-startup',
                domain: 'techstartup.com',
                settings: {
                  timezone: 'UTC',
                  language: 'en',
                  notifications: {
                    email: true,
                    push: false,
                    sms: false,
                  },
                  branding: {
                    primaryColor: '#10B981',
                    secondaryColor: '#059669',
                    companyName: 'Tech Startup',
                  },
                  features: {
                    aiAgents: false,
                    analytics: true,
                    multiPlatform: true,
                    customIntegrations: false,
                  },
                },
                subscription: {
                  plan: 'starter',
                  status: 'active',
                  currentPeriodStart: '2024-01-01T00:00:00Z',
                  currentPeriodEnd: '2024-12-31T23:59:59Z',
                  cancelAtPeriodEnd: false,
                },
                createdAt: '2024-01-01T00:00:00Z',
                updatedAt: '2024-01-01T00:00:00Z',
              },
            ] as T,
            success: true,
          });
        } else if (url.includes('/api/tenants/1')) {
          // Mock single tenant
          resolve({
            data: {
              id: '1',
              name: 'Acme Corporation',
              slug: 'acme-corp',
              domain: 'acme.com',
              settings: {
                timezone: 'UTC',
                language: 'en',
                notifications: {
                  email: true,
                  push: true,
                  sms: false,
                },
                branding: {
                  primaryColor: '#3B82F6',
                  secondaryColor: '#1F2937',
                  companyName: 'Acme Corporation',
                },
                features: {
                  aiAgents: true,
                  analytics: true,
                  multiPlatform: true,
                  customIntegrations: false,
                },
              },
              subscription: {
                plan: 'professional',
                status: 'active',
                currentPeriodStart: '2024-01-01T00:00:00Z',
                currentPeriodEnd: '2024-12-31T23:59:59Z',
                cancelAtPeriodEnd: false,
              },
              createdAt: '2024-01-01T00:00:00Z',
              updatedAt: '2024-01-01T00:00:00Z',
            } as T,
            success: true,
          });
        } else if (url.includes('/api/auth/me')) {
          // Mock user data with roles
          resolve({
            data: {
              id: '1',
              email: 'admin@acme.com',
              name: 'John Doe',
              role: 'admin',
              tenantId: '1',
              tenantRole: 'admin',
              isActive: true,
              lastLoginAt: '2024-01-15T10:30:00Z',
              createdAt: '2024-01-01T00:00:00Z',
              updatedAt: '2024-01-15T10:30:00Z',
            } as T,
            success: true,
          });
        } else {
          // Default mock response
          resolve({
            data: [] as T,
            success: true,
          });
        }
      }, 500); // 500ms delay to simulate network
    });
  }
}

export const apiClient = new ApiClient();

export async function fetchChatSnapshots(params: Record<string, any>): Promise<ChatSnapshotResponse> {
  const query = new URLSearchParams(params).toString();
  const response = await apiClient.get<ChatSnapshotResponse>(`${CHAT_SNAPSHOT_ENDPOINTS.LIST()}?${query}`);
  return response.data;
} 