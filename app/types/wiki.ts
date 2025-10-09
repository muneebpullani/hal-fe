// Wiki Record Types
export interface WikiRecord {
  key: string;
  title: string;
  description?: string;
  content: any;
  content_type: 'text' | 'json' | 'array' | 'markdown' | 'html';
  tags: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by: string;
  tenant_id: string;
}

export interface WikiRecordCreate {
  key: string;
  title: string;
  description?: string;
  content: any;
  content_type?: 'text' | 'json' | 'array' | 'markdown' | 'html';
  tags?: string[];
  is_active?: boolean;
}

export interface WikiRecordUpdate {
  title?: string;
  description?: string;
  content?: any;
  content_type?: 'text' | 'json' | 'array' | 'markdown' | 'html';
  tags?: string[];
  is_active?: boolean;
}

export interface WikiSearchRequest {
  query?: string;
  tags?: string[];
  content_type?: 'text' | 'json' | 'array' | 'markdown' | 'html';
  is_active?: boolean;
  limit?: number;
  offset?: number;
}

export interface WikiSearchResponse {
  records: WikiRecord[];
  total: number;
  limit: number;
  offset: number;
}

// Content type specific interfaces
export interface TextContent {
  type: 'text';
  value: string;
}

export interface JsonContent {
  type: 'json';
  value: Record<string, any>;
}

export interface ArrayContent {
  type: 'array';
  value: any[];
}

export interface MarkdownContent {
  type: 'markdown';
  value: string;
}

export interface HtmlContent {
  type: 'html';
  value: string;
}

export type WikiContent = TextContent | JsonContent | ArrayContent | MarkdownContent | HtmlContent;



