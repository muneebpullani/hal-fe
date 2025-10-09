import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { WikiAPI } from '../../lib/api/wiki';
import type {
  WikiRecord,
  WikiRecordCreate,
  WikiRecordUpdate,
  WikiSearchRequest,
  WikiSearchResponse,
} from '../../types/wiki';

// Query keys
export const wikiKeys = {
  all: ['wiki'] as const,
  records: () => [...wikiKeys.all, 'records'] as const,
  record: (key: string) => [...wikiKeys.records(), key] as const,
  search: (params: WikiSearchRequest) => [...wikiKeys.all, 'search', params] as const,
};

// Hooks for wiki records
export function useWikiRecords() {
  return useQuery({
    queryKey: wikiKeys.records(),
    queryFn: async () => {
      const response = await WikiAPI.records.list();
      // The API returns the records directly, not wrapped in a data property
      return response.data || response;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useWikiRecord(key: string, enabled: boolean = true) {
  return useQuery({
    queryKey: wikiKeys.record(key),
    queryFn: async () => {
      const response = await WikiAPI.records.get(key);
      // The API returns the record directly, not wrapped in a data property
      return response.data || response;
    },
    enabled: enabled && !!key,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCreateWikiRecord() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: WikiRecordCreate) => {
      const response = await WikiAPI.records.create(data);
      // The API returns the record directly, not wrapped in a data property
      return response.data || response;
    },
    onSuccess: (newRecord) => {
      // Invalidate and refetch wiki records
      queryClient.invalidateQueries({ queryKey: wikiKeys.records() });
      // Add the new record to the cache
      queryClient.setQueryData(wikiKeys.record(newRecord.key), newRecord);
    },
  });
}

export function useUpdateWikiRecord(key: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: WikiRecordUpdate) => {
      const response = await WikiAPI.records.update(key, data);
      // The API returns the record directly, not wrapped in a data property
      return response.data || response;
    },
    onSuccess: (updatedRecord) => {
      // Update the specific record in cache
      queryClient.setQueryData(wikiKeys.record(key), updatedRecord);
      // Invalidate records list to ensure consistency
      queryClient.invalidateQueries({ queryKey: wikiKeys.records() });
    },
  });
}

export function useDeleteWikiRecord() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (key: string) => {
      await WikiAPI.records.delete(key);
      return key;
    },
    onSuccess: (deletedKey) => {
      // Remove the record from cache
      queryClient.removeQueries({ queryKey: wikiKeys.record(deletedKey) });
      // Invalidate records list
      queryClient.invalidateQueries({ queryKey: wikiKeys.records() });
    },
  });
}

// Search hook
export function useWikiSearch(params: WikiSearchRequest, enabled: boolean = true) {
  return useQuery({
    queryKey: wikiKeys.search(params),
    queryFn: async () => {
      const response = await WikiAPI.search.search(params);
      // The API returns the search results directly, not wrapped in a data property
      return response.data || response;
    },
    enabled: enabled && (!!params.query || !!params.tags?.length || params.content_type !== undefined),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}
