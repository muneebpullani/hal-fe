// Property Types based on backend API documentation

export type FieldType = 
  | 'string' 
  | 'number' 
  | 'boolean' 
  | 'date' 
  | 'email' 
  | 'url' 
  | 'array' 
  | 'object';

export interface ValidationRules {
  options?: Array<{ value: string; label: string }>;
  pattern?: string;
  min_length?: number;
  max_length?: number;
  min_value?: number;
  max_value?: number;
}

export interface PropertyConfig {
  type: FieldType;
  required?: boolean;
  display_name?: string;
  max_length?: number;
  min_value?: number;
  max_value?: number;
  indexed?: boolean;
  validation_rules?: ValidationRules;
}

export interface PropertyCreate {
  property_name: string;
  property_config: PropertyConfig;
}

export interface PropertyUpdate {
  property_config: PropertyConfig;
}

export interface PropertyPatch {
  type?: FieldType;
  required?: boolean;
  display_name?: string;
  max_length?: number;
  min_value?: number;
  max_value?: number;
  indexed?: boolean;
  validation_rules?: ValidationRules;
}

export interface TableSchemaPatch {
  properties_to_add?: Record<string, PropertyConfig>;
  properties_to_update?: Record<string, PropertyConfig>;
  properties_to_remove?: string[];
}

export interface PropertyResponse {
  message: string;
}

// UI Configuration Types
export interface UIConfiguration {
  display_order?: string[];
  hidden_properties?: string[];
  property_groups?: Record<string, string[]>;
  column_widths?: Record<string, number>;
}

// Property Type Mappings for UI
export const PROPERTY_TYPE_MAP = {
  'string': 'text',
  'number': 'number',
  'boolean': 'boolean',
  'date': 'date',
  'email': 'email',
  'url': 'url',
  'array': 'array',
  'object': 'object',
} as const;

export const UI_PROPERTY_TYPE_MAP = {
  'text': 'string',
  'number': 'number',
  'boolean': 'boolean',
  'date': 'date',
  'email': 'email',
  'url': 'url',
  'array': 'array',
  'object': 'object',
} as const;

// Default property configurations
export const DEFAULT_PROPERTY_CONFIGS: Record<string, Partial<PropertyConfig>> = {
  'string': {
    type: 'string',
    required: false,
    max_length: 255,
    indexed: false,
  },
  'number': {
    type: 'number',
    required: false,
    indexed: false,
  },
  'boolean': {
    type: 'boolean',
    required: false,
    indexed: false,
  },
  'date': {
    type: 'date',
    required: false,
    indexed: false,
  },
  'email': {
    type: 'email',
    required: false,
    indexed: false,
  },
  'url': {
    type: 'url',
    required: false,
    indexed: false,
  },
  'array': {
    type: 'array',
    required: false,
    indexed: false,
  },
  'object': {
    type: 'object',
    required: false,
    indexed: false,
  },
};

