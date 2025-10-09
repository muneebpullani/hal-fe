# Tables API Structure Documentation

## Overview

This document outlines the new unified table endpoints structure that organizes all table-related operations across multiple levels: schemas, properties, data, import/export, and agent interfaces.

## Structure

### 1. Schema Management (`/api/v1/tables/schemas/tables`)

**Purpose**: Manage table schemas and metadata

**Endpoints**:
- `GET /api/v1/tables/schemas/tables` - List all table schemas
- `POST /api/v1/tables/schemas/tables` - Create new table schema
- `GET /api/v1/tables/schemas/tables/{tableId}` - Get specific table schema
- `PUT /api/v1/tables/schemas/tables/{tableId}` - Update table schema
- `DELETE /api/v1/tables/schemas/tables/{tableId}` - Delete table schema

**Usage**:
```typescript
import { TablesAPI } from './lib/api/tables-unified';

// List all schemas
const schemas = await TablesAPI.schemas.list();

// Create new schema
const newSchema = await TablesAPI.schemas.create({
  table_name: 'Users',
  description: 'User data table',
  fields: { /* field definitions */ }
});

// Get specific schema
const schema = await TablesAPI.schemas.get('table-123');
```

### 2. Properties Management (`/api/v1/tables/schemas/tables/{tableId}/properties`)

**Purpose**: Manage individual properties/fields within a table schema

**Endpoints**:
- `GET /api/v1/tables/schemas/tables/{tableId}/properties` - List all properties
- `POST /api/v1/tables/schemas/tables/{tableId}/properties` - Create new property
- `GET /api/v1/tables/schemas/tables/{tableId}/properties/{propertyId}` - Get specific property
- `PUT /api/v1/tables/schemas/tables/{tableId}/properties/{propertyId}` - Update property
- `DELETE /api/v1/tables/schemas/tables/{tableId}/properties/{propertyId}` - Delete property
- `POST /api/v1/tables/schemas/tables/{tableId}/properties/bulk` - Bulk create properties
- `PUT /api/v1/tables/schemas/tables/{tableId}/properties/bulk` - Bulk update properties
- `DELETE /api/v1/tables/schemas/tables/{tableId}/properties/bulk` - Bulk delete properties
- `POST /api/v1/tables/schemas/tables/{tableId}/properties/reorder` - Reorder properties
- `POST /api/v1/tables/schemas/tables/{tableId}/properties/{propertyId}/validate` - Validate property

**Usage**:
```typescript
// List properties
const properties = await TablesAPI.properties.list('table-123');

// Create new property
const newProperty = await TablesAPI.properties.create('table-123', {
  name: 'email',
  type: 'email',
  display_name: 'Email Address',
  required: true
});

// Bulk create properties
const bulkResult = await TablesAPI.properties.bulkCreate('table-123', {
  properties: [
    { name: 'name', type: 'text', required: true },
    { name: 'age', type: 'number', required: false }
  ]
});
```

### 3. Data Operations (`/api/v1/tables/data/tables/{tableId}`)

**Purpose**: Manage table data (rows)

**Endpoints**:
- `POST /api/v1/tables/data/tables/{tableId}/query` - Query table data
- `POST /api/v1/tables/data/tables/{tableId}/rows` - Create new row
- `GET /api/v1/tables/data/tables/{tableId}/rows/{rowId}` - Get specific row
- `PUT /api/v1/tables/data/tables/{tableId}/rows/{rowId}` - Update row
- `DELETE /api/v1/tables/data/tables/{tableId}/rows/{rowId}` - Delete row
- `POST /api/v1/tables/data/tables/{tableId}/rows/bulk` - Bulk create rows
- `PUT /api/v1/tables/data/tables/{tableId}/rows/bulk` - Bulk update rows
- `DELETE /api/v1/tables/data/tables/{tableId}/rows/bulk` - Bulk delete rows

**Usage**:
```typescript
// Query data
const data = await TablesAPI.data.query('table-123', {
  limit: 50,
  offset: 0,
  filters: { status: 'active' }
});

// Create row
const newRow = await TablesAPI.data.createRow('table-123', {
  name: 'John Doe',
  email: 'john@example.com'
});

// Bulk operations
const bulkResult = await TablesAPI.data.bulkCreate('table-123', {
  rows: [
    { name: 'User 1', email: 'user1@example.com' },
    { name: 'User 2', email: 'user2@example.com' }
  ]
});
```

### 4. Import Operations (`/api/v1/tables/data/tables/{tableId}/import`)

**Purpose**: Import data into tables

**Endpoints**:
- `POST /api/v1/tables/data/tables/{tableId}/import/preview` - Preview import data
- `POST /api/v1/tables/data/tables/{tableId}/import/execute` - Execute import
- `GET /api/v1/tables/import/status/{importJobId}` - Get import status
- `GET /api/v1/tables/import/templates` - Get import templates
- `POST /api/v1/tables/data/tables/{tableId}/import/templates/{templateId}` - Apply import template
- `POST /api/v1/tables/data/tables/{tableId}/import/validate` - Validate import data
- `GET /api/v1/tables/data/tables/{tableId}/import/history` - Get import history
- `GET /api/v1/tables/data/tables/{tableId}/import/history/{importJobId}` - Get import history detail

**Usage**:
```typescript
// Preview import
const preview = await TablesAPI.import.preview('table-123', {
  file_content: 'base64encodeddata',
  file_name: 'users.csv',
  format: 'csv',
  has_header: true
});

// Execute import
const importJob = await TablesAPI.import.execute('table-123', {
  file_content: 'base64encodeddata',
  file_name: 'users.csv',
  format: 'csv',
  field_mapping: { 'csv_name': 'name', 'csv_email': 'email' },
  has_header: true
});

// Check import status
const status = await TablesAPI.import.getStatus(importJob.import_job_id);
```

### 5. Export Operations (`/api/v1/tables/data/tables/{tableId}/export`)

**Purpose**: Export table data

**Endpoints**:
- `GET /api/v1/tables/data/tables/{tableId}/export/csv` - Export as CSV
- `GET /api/v1/tables/data/tables/{tableId}/export/json` - Export as JSON
- `GET /api/v1/tables/data/tables/{tableId}/export/excel` - Export as Excel
- `GET /api/v1/tables/export/status/{exportJobId}` - Get export status
- `POST /api/v1/tables/export/bulk/csv` - Bulk export CSV
- `POST /api/v1/tables/export/bulk/json` - Bulk export JSON
- `POST /api/v1/tables/data/tables/{tableId}/export/csv/filtered` - Export filtered CSV
- `POST /api/v1/tables/data/tables/{tableId}/export/json/filtered` - Export filtered JSON
- `POST /api/v1/tables/data/tables/{tableId}/export/excel/filtered` - Export filtered Excel

**Usage**:
```typescript
// Export CSV
const csvExport = await TablesAPI.export.csv('table-123', {
  limit: 1000,
  fields: ['name', 'email']
});

// Export with filters
const filteredExport = await TablesAPI.export.filteredCsv('table-123', {
  status: 'active',
  created_after: '2024-01-01'
}, {
  limit: 500
});

// Bulk export
const bulkExport = await TablesAPI.export.bulkCsv(['table-123', 'table-456'], {
  format: 'csv'
});
```

### 6. Agent Interface (`/api/v1/tables/agents/tables`)

**Purpose**: Provide simplified interface for AI agents

**Endpoints**:
- `GET /api/v1/tables/agents/tables` - List tables for agents
- `GET /api/v1/tables/agents/tables/{tableId}/schema` - Get schema for agent
- `POST /api/v1/tables/agents/tables/{tableId}/query` - Query data for agent

**Usage**:
```typescript
// Get tables for agents
const agentTables = await TablesAPI.agents.list();

// Query data for agent
const agentData = await TablesAPI.agents.query('table-123', {
  limit: 10,
  filters: { /* agent-specific filters */ }
});
```

## React Hooks

The new structure includes comprehensive React hooks for all operations:

### Schema Hooks
```typescript
import { 
  useTableSchemas, 
  useTableSchema, 
  useCreateTable, 
  useUpdateTableSchema, 
  useDeleteTable 
} from './hooks/api/useTablesUnified';

// Use in components
const { data: schemas, isLoading } = useTableSchemas();
const { data: schema } = useTableSchema('table-123');
const createTable = useCreateTable();
```

### Property Hooks
```typescript
import { 
  useTableProperties, 
  useCreateProperty, 
  useUpdateProperty, 
  useDeleteProperty,
  useBulkCreateProperties,
  useReorderProperties 
} from './hooks/api/useTablesUnified';

// Use in components
const { data: properties } = useTableProperties('table-123');
const createProperty = useCreateProperty('table-123');
```

### Data Hooks
```typescript
import { 
  useTableData, 
  useCreateRow, 
  useUpdateRow, 
  useDeleteRow,
  useBulkCreateRows,
  useBulkUpdateRows,
  useBulkDeleteRows 
} from './hooks/api/useTablesUnified';

// Use in components
const { data: tableData } = useTableData('table-123', { limit: 50 });
const createRow = useCreateRow('table-123');
```

### Import/Export Hooks
```typescript
import { 
  useImportPreview, 
  useImportExecute, 
  useImportStatus,
  useExportCsv, 
  useExportJson, 
  useExportExcel,
  useExportStatus 
} from './hooks/api/useTablesUnified';

// Use in components
const exportCsv = useExportCsv('table-123');
const importPreview = useImportPreview('table-123');
```

## Query Keys Structure

The new query keys structure provides better organization and cache management:

```typescript
import { queryKeys } from './lib/api/query-config';

// Schema queries
queryKeys.tables.schemas.list(filters)
queryKeys.tables.schemas.detail(tableId)

// Property queries
queryKeys.tables.properties.list(tableId, filters)
queryKeys.tables.properties.detail(tableId, propertyId)

// Data queries
queryKeys.tables.data.query(tableId, params)
queryKeys.tables.data.row(tableId, rowId)

// Import queries
queryKeys.tables.imports.preview(tableId, fileHash)
queryKeys.tables.imports.status(jobId)

// Export queries
queryKeys.tables.exports.status(jobId)
```

## Benefits

1. **Consistency**: All endpoints follow the same URL pattern
2. **Scalability**: Easy to add new operations at each level
3. **Maintainability**: Clear separation of concerns
4. **Type Safety**: Better TypeScript support with organized endpoints
5. **Developer Experience**: Intuitive API structure
6. **Future-Proof**: Easy to extend with new features

## Migration Guide

### From Old Structure to New Structure

**Old**:
```typescript
// Old way
const schema = await apiClient.get(`/api/v1/tables/schemas/tables/${tableId}`);
const data = await apiClient.post(`/api/v1/tables/data/tables/${tableId}/query`, query);
```

**New**:
```typescript
// New way
const schema = await TablesAPI.schemas.get(tableId);
const data = await TablesAPI.data.query(tableId, query);
```

### Component Updates

**Old**:
```typescript
// Old way
import { TABLES_ENDPOINTS } from './lib/api/endpoints/tables';
const schema = await apiClient.get(TABLES_ENDPOINTS.GET_SCHEMA(tableId));
```

**New**:
```typescript
// New way
import { TablesAPI } from './lib/api/tables-unified';
const schema = await TablesAPI.schemas.get(tableId);
```

## Examples

### Complete Table Management Example

```typescript
import { TablesAPI } from './lib/api/tables-unified';

// 1. Create a new table
const newTable = await TablesAPI.schemas.create({
  table_name: 'Products',
  description: 'Product catalog',
  fields: {
    name: { type: 'text', required: true },
    price: { type: 'number', required: true },
    category: { type: 'text', required: false }
  }
});

// 2. Add properties
await TablesAPI.properties.create(newTable.table_id, {
  name: 'description',
  type: 'text',
  display_name: 'Product Description'
});

// 3. Add data
await TablesAPI.data.createRow(newTable.table_id, {
  name: 'Laptop',
  price: 999.99,
  category: 'Electronics',
  description: 'High-performance laptop'
});

// 4. Query data
const products = await TablesAPI.data.query(newTable.table_id, {
  limit: 10,
  filters: { category: 'Electronics' }
});

// 5. Export data
const csvExport = await TablesAPI.export.csv(newTable.table_id, {
  fields: ['name', 'price', 'category']
});
```

### React Component Example

```typescript
import React from 'react';
import { useTableData, useExportCsv, useCreateRow } from './hooks/api/useTablesUnified';

function ProductTable({ tableId }: { tableId: string }) {
  const { data: products, isLoading } = useTableData(tableId, { limit: 50 });
  const exportCsv = useExportCsv(tableId);
  const createRow = useCreateRow(tableId);

  const handleExport = () => {
    exportCsv.mutate({ fields: ['name', 'price'] });
  };

  const handleAddProduct = () => {
    createRow.mutate({
      name: 'New Product',
      price: 0,
      category: 'General'
    });
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <button onClick={handleExport}>Export CSV</button>
      <button onClick={handleAddProduct}>Add Product</button>
      {/* Render table */}
    </div>
  );
}
```

This new structure provides a comprehensive, organized, and scalable approach to managing table endpoints across all levels of your application.
