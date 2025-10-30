import { apiClient } from './client';
import { WIKI_ENDPOINTS } from './endpoints/wiki';
import type {
  WikiRecord,
  WikiRecordCreate,
  WikiRecordUpdate,
  WikiSearchRequest,
  WikiSearchResponse,
} from '../../types/wiki';

// Wiki API Client
export class WikiAPI {
  // Record operations
  static records = {
    list: () => 
      apiClient.get<WikiRecord[]>(WIKI_ENDPOINTS.RECORDS.LIST()),
    
    get: (key: string) => 
      apiClient.get<WikiRecord>(WIKI_ENDPOINTS.RECORDS.GET(key)),
    
    create: (data: WikiRecordCreate) => 
      apiClient.post<WikiRecord>(WIKI_ENDPOINTS.RECORDS.CREATE(), data),
    
    update: (key: string, data: WikiRecordUpdate) => 
      apiClient.put<WikiRecord>(WIKI_ENDPOINTS.RECORDS.UPDATE(key), data),
    
    delete: (key: string) => 
      apiClient.delete<void>(WIKI_ENDPOINTS.RECORDS.DELETE(key)),
  };

  // Search operations
  static search = {
    search: (data: WikiSearchRequest) => 
      apiClient.post<WikiSearchResponse>(WIKI_ENDPOINTS.SEARCH.SEARCH(), data),
  };
}
















