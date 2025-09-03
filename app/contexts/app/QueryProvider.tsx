import { QueryClient, QueryClientProvider, type QueryClientConfig } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState, type ReactNode } from 'react';

interface QueryProviderProps {
  children: ReactNode;
}

// Enhanced error type for better TypeScript support
interface ApiError {
  status: number;
  message: string;
  code?: string;
  details?: Record<string, any>;
}

// Query client configuration with better TypeScript support
const createQueryClient = (): QueryClient => {
  const config: QueryClientConfig = {
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
        retry: (failureCount: number, error: unknown) => {
          // Type-safe error handling
          const apiError = error as ApiError;
          
          // Don't retry on 4xx errors (client errors)
          if (apiError?.status >= 400 && apiError?.status < 500) {
            return false;
          }
          
          // Don't retry on 5xx errors after 3 attempts
          if (apiError?.status >= 500 && failureCount >= 3) {
            return false;
          }
          
          // Retry up to 3 times for other errors
          return failureCount < 3;
        },
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: false,
      },
    },
  };

  return new QueryClient(config);
};

export function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
} 