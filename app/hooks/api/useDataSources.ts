import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../lib/api/client';
import { DATA_SOURCES_ENDPOINTS } from '../../lib/api/endpoints/data-sources';

// Data Sources API response types
export interface DataSource {
  data_source_id: string;
  tenant_id: string;
  data_source_type: string;
  name: string;
  description: string;
  source_id: string;
  source_name: string;
  access_mode: string;
  status: string;
  created_at: number;
  updated_at: number;
  created_by: string;
  tools_available: string[];
}

// Query keys
export const dataSourceKeys = {
  all: ['data-sources'] as const,
  lists: () => [...dataSourceKeys.all, 'list'] as const,
  listByType: (type: string) => [...dataSourceKeys.all, 'list', type] as const,
};

// Hook
export function useDataSources() {
  return useQuery({
    queryKey: dataSourceKeys.lists(),
    queryFn: async () => {
      return await apiClient.get<DataSource[]>(DATA_SOURCES_ENDPOINTS.LIST());
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook for filtered data sources by type
export function useDataSourcesByType(type: string) {
  return useQuery({
    queryKey: dataSourceKeys.listByType(type),
    queryFn: async () => {
      return await apiClient.get<DataSource[]>(DATA_SOURCES_ENDPOINTS.LIST_BY_TYPE(type));
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Convenience hooks for specific types
export function useWikiDataSources() {
  return useDataSourcesByType('wiki');
}

export function useTableDataSources() {
  return useDataSourcesByType('table');
}
