"use client"

import * as React from "react"
import type {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  RowSelectionState,
} from "@tanstack/react-table"
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, ChevronDown, MoreHorizontal, Plus, Trash2, Type, Hash, Mail, Link, Calendar, CheckSquare, Database, Users, Phone, Calculator, Search, Image, MousePointer, Download } from "lucide-react"

import { Button } from "../ui/button"
import { Checkbox } from "../ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { Input } from "../ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table"
import { Badge } from "../ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { useTableData } from "../../hooks/api/useTables"
import { useRowOperations } from "../../hooks/api/useRowOperations"
import { TablesAPI } from "../../lib/api/tables-unified"
import { useExportCsv, useExportJson, useExportExcel } from "../../hooks/api/useTablesUnified"
import { usePropertyOperations } from "../../hooks/api/usePropertyOperations"
import { DEFAULT_PROPERTY_CONFIGS, PROPERTY_TYPE_MAP, type FieldType } from "../../lib/api/property-types"
import { PropertyTypeDropdown } from "./PropertyTypeDropdown"
import { ColumnHeaderDropdown } from "./ColumnHeaderDropdown"
import { toast } from "sonner"

// Editable cell component for both local and API data
const EditableCell = React.memo(({ 
  value, 
  field, 
  fieldName, 
  rowId, 
  onUpdate,
  isLocalRow = false,
  rowOps,
  version = 1
}: { 
  value: any; 
  field: any; 
  fieldName: string; 
  rowId: string; 
  onUpdate: (value: any) => void;
  isLocalRow?: boolean;
  rowOps?: any;
  version?: number;
}) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [editValue, setEditValue] = React.useState(value || '');

  React.useEffect(() => {
    setEditValue(value || '');
  }, [value]);

  const handleSave = () => {
    // Check if the value has actually changed
    const hasChanged = editValue !== (value || '');
    
    if (!hasChanged) {
      // No change, just exit editing mode
      setIsEditing(false);
      return;
    }

    if (isLocalRow) {
      // For local rows, just update the local state
      onUpdate(editValue);
      setIsEditing(false);
    } else if (rowOps) {
      // Determine if this is a new row (no _id) or existing row (has _id)
      const isNewRow = !rowId || rowId.startsWith('local_row_');
      
      if (isNewRow) {
        // For new rows, use CREATE endpoint (POST)
        rowOps.createRow({ [fieldName]: editValue });
        setIsEditing(false);
      } else {
        // For existing rows, use updateCell for better optimistic updates
        rowOps.updateCell(rowId, fieldName, editValue, version, () => {
          // Rollback callback - revert the local edit value
          setEditValue(value || '');
        });
        setIsEditing(false);
      }
    } else {
      // Fallback to local update
      onUpdate(editValue);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditValue(value || '');
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <div className="w-full h-full">
        <Input
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          className="w-full h-full border-0 focus:ring-1 focus:ring-blue-500 p-0 m-0"
          autoFocus
        />
      </div>
    );
  }

  return (
    <div 
      className="w-full h-full cursor-pointer hover:bg-gray-50 rounded flex items-center"
      onClick={() => setIsEditing(true)}
    >
      <span className="truncate">{value || <span className="text-gray-400">&nbsp;</span>}</span>
    </div>
  );
});

// Define types locally to match the hooks file
interface TableField {
  type: 'string' | 'number' | 'boolean' | 'date' | 'email' | 'url' | 'select';
  required: boolean;
  display_name: string;
  description?: string | null;
  query_metadata?: any;
  max_length?: number | null;
  min_value?: number | null;
  max_value?: number | null;
  indexed: boolean;
  validation_rules?: any | null;
  added_at: string;
  added_by: string;
  // Legacy fields for backward compatibility
  label?: string;
  placeholder?: string;
  validation?: {
    min_length?: number;
    max_length?: number;
    min?: number;
    max?: number;
    pattern?: string;
  };
  options?: Array<{ value: string; label: string }>;
}

interface TableSchema {
  table_id: string;
  table_name: string;
  description?: string;
  tenant_id: string;
  user_id: string;
  properties: Record<string, TableField>; // Main backend field
  fields?: Record<string, TableField>; // Optional for backward compatibility
  ui: {
    display_order: string[];
    hidden_fields?: string[];
    field_groups?: Record<string, string[]>;
  };
  suggested_indexes: Array<{
    field: string;
    unique?: boolean;
    type?: string;
  }>;
  created_at: string; // Backend returns ISO string
  updated_at: string; // Backend returns ISO string
  version: number;
}

interface TableQueryRequest {
  filters?: Record<string, any>;
  search?: string;
  sort?: Array<{ field: string; direction: 'asc' | 'desc' }>;
  limit?: number;
  offset?: number;
  include_metadata?: boolean;
}

interface AdvancedDataTableProps {
  tableId: string;
  schema: TableSchema;
  initialQuery?: TableQueryRequest;
  onAddProperty?: (fieldType: string, fieldName: string, fieldConfig?: any) => void;
  onAddRow?: () => void; // Optional callback for row management
  onUpdateCell?: (rowId: string, fieldName: string, value: any) => void; // Optional callback for cell updates
}

// Memoized empty state row component
const EmptyStateRow = React.memo(({ colSpan }: { colSpan: number }) => (
  <TableRow>
    <TableCell
      colSpan={colSpan}
      className="h-24 text-center"
    >
      <div className="text-muted-foreground">
        No data rows found
      </div>
    </TableCell>
  </TableRow>
));

// Memoized component for better performance
export const AdvancedDataTable = React.memo(function AdvancedDataTable({ 
  tableId, 
  schema, 
  initialQuery = {}, 
  onAddProperty,
  onAddRow: externalOnAddRow,
  onUpdateCell: externalOnUpdateCell
}: AdvancedDataTableProps) {
  // Debug: Log that AdvancedDataTable is being rendered (removed to prevent infinite re-renders)
  // console.log('🔧 AdvancedDataTable component rendered');
  
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})
  const [globalFilter, setGlobalFilter] = React.useState("")

  // Initialize comprehensive row operations
  const rowOps = useRowOperations(tableId)
  
  // Initialize export operations
  const exportCsv = useExportCsv(tableId)
  const exportJson = useExportJson(tableId)
  const exportExcel = useExportExcel(tableId)
  
  // Initialize property operations
  const propertyOps = usePropertyOperations(tableId)


  // Helper function to get default value for field type
  const getDefaultValue = React.useCallback((fieldType: string) => {
    switch (fieldType) {
      case 'boolean':
        return false;
      case 'number':
        return 0;
      case 'date':
        return new Date().toISOString().split('T')[0];
      case 'select':
        return '';
      default:
        return '';
    }
  }, []);

  // Memoized add row handler to prevent infinite re-renders
  const handleAddRow = React.useCallback(() => {
    // If external onAddRow callback is provided, use it (for local row management)
    if (externalOnAddRow) {
      externalOnAddRow();
      return;
    }

    // Otherwise, use API call (for existing tables)
    if (!schema?.fields) {
      console.error('No schema fields available');
      return;
    }

    if (!tableId) {
      console.error('No tableId available');
      toast.error('No table ID available. Cannot add row.');
      return;
    }

    // Create default data for new row based on schema fields
    const newRowData: Record<string, any> = {};
    const fields = schema.fields || schema.properties || {};
    Object.entries(fields).forEach(([fieldName, field]) => {
      newRowData[fieldName] = getDefaultValue(field.type);
    });

    // Create an empty row using the empty row endpoint
    rowOps.createEmptyRow();
  }, [externalOnAddRow, schema?.fields, schema?.properties, tableId, rowOps, getDefaultValue]);

  // Memoized helper function to render cell values based on field type
  const renderCellValue = React.useCallback((value: any, field: any) => {
    if (value === null || value === undefined) {
      return <span className="text-muted-foreground">—</span>
    }

    switch (field.type) {
      case 'boolean':
        return (
          <Badge variant={value ? 'default' : 'secondary'}>
            {value ? 'Yes' : 'No'}
          </Badge>
        )
      case 'select':
        const option = field.options?.find((opt: any) => opt.value === value)
        return (
          <Badge variant="outline">
            {option?.label || value}
          </Badge>
        )
      case 'email':
        return (
          <a href={`mailto:${value}`} className="text-blue-600 hover:underline">
            {value}
          </a>
        )
      case 'url':
        return (
          <a href={value} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
            {value}
          </a>
        )
      case 'date':
        return new Date(value).toLocaleDateString()
      case 'number':
        return new Intl.NumberFormat().format(value)
      default:
        return String(value)
    }
  }, []);

  // Memoize query parameters to prevent infinite re-renders
  const queryParams = React.useMemo(() => ({
    limit: 100,
    skip: 0,
    sort: { created_at: 'desc' as const },
    // Convert old format to new format if needed
    ...(initialQuery?.sort && Array.isArray(initialQuery.sort) 
      ? { sort: Object.fromEntries(initialQuery.sort.map(s => [s.field, s.direction])) }
      : {}),
    ...(initialQuery?.limit ? { limit: initialQuery.limit } : {}),
    ...(initialQuery?.offset ? { skip: initialQuery.offset } : {}),
  }), [initialQuery?.limit, initialQuery?.offset, initialQuery?.sort, initialQuery?.filters]);

  // Fetch table data from API using React Query
  const { data: tableData, isLoading, error } = useTableData(tableId, queryParams);

  // Debug: Log schema and data state
  React.useEffect(() => {
    console.log('🔍 AdvancedDataTable Debug:', {
      tableId,
      schema: schema ? {
        table_name: schema.table_name,
        properties: Object.keys(schema.properties || {}),
        display_order: schema.ui?.display_order || []
      } : null,
      tableData: tableData ? {
        rows: tableData.rows?.length || 0,
        total: tableData.total || 0
      } : null,
      isLoading,
      error: error?.message || null
    });
  }, [tableId, schema, tableData, isLoading, error]);

  // Memoize table data to prevent unnecessary re-renders
  const memoizedTableData = React.useMemo(() => {
    return tableData?.rows || [];
  }, [tableData?.rows]);

  // Removed debug logging to prevent performance issues

  // Function to get icon for field type
  const getFieldTypeIcon = (fieldType: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      'text': <Type className="h-4 w-4" />,
      'string': <Type className="h-4 w-4" />,
      'number': <Hash className="h-4 w-4" />,
      'email': <Mail className="h-4 w-4" />,
      'url': <Link className="h-4 w-4" />,
      'date': <Calendar className="h-4 w-4" />,
      'boolean': <CheckSquare className="h-4 w-4" />,
      'select': <Database className="h-4 w-4" />,
      'multiselect': <Users className="h-4 w-4" />,
      'phone': <Phone className="h-4 w-4" />,
      'formula': <Calculator className="h-4 w-4" />,
      'relation': <Database className="h-4 w-4" />,
      'rollup': <Search className="h-4 w-4" />,
      'files': <Image className="h-4 w-4" />,
      'button': <MousePointer className="h-4 w-4" />,
    };
    return iconMap[fieldType] || <Type className="h-4 w-4" />; // Default to Type icon
  };

  // Create columns dynamically based on schema
  const columns: ColumnDef<any>[] = React.useMemo(() => {
    // Operational columns (selection, actions)
    const operationalColumns: ColumnDef<any>[] = [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
          />
        ),
        enableSorting: false,
        enableHiding: false,
        size: 40,
      },
    ]

    // Add schema-based columns
    const fieldColumns: ColumnDef<any>[] = (schema.ui.display_order || [])
      .filter((fieldName, index, array) => {
        // Remove duplicates and hidden fields
        return array.indexOf(fieldName) === index && !(schema.ui.hidden_fields || []).includes(fieldName);
      })
      .filter(fieldName => {
        // Only include fields that still exist in the schema
        const fields = schema.fields || schema.properties || {};
        return fields[fieldName] !== undefined;
      })
      .map(fieldName => {
        const fields = schema.fields || schema.properties || {};
        const field = fields[fieldName]
        
        return {
          accessorKey: fieldName,
          header: ({ column }) => {
            return (
              <ColumnHeaderDropdown
                columnName={field?.display_name || field?.label || fieldName}
                isSorted={!!column.getIsSorted()}
                sortDirection={column.getIsSorted() as 'asc' | 'desc'}
                isVisible={column.getIsVisible()}
                onSort={(direction) => {
                  if (direction === null) {
                    column.clearSorting()
                  } else {
                    column.toggleSorting(direction === 'desc')
                  }
                }}
                onToggleVisibility={() => column.toggleVisibility()}
                onRename={() => {
                  const currentDisplayName = field?.display_name || field?.label || fieldName;
                  const newDisplayName = prompt(`Rename column "${currentDisplayName}":`, currentDisplayName);
                  if (newDisplayName && newDisplayName !== currentDisplayName) {
                    propertyOps.renameProperty(fieldName, newDisplayName);
                  }
                }}
                onDelete={() => {
                  if (confirm(`Are you sure you want to delete the column "${fieldName}"? This will permanently remove the property and all its data.`)) {
                    propertyOps.deleteProperty(fieldName);
                  }
                }}
              >
                <Button
                  variant="ghost"
                  className="h-8 px-2 lg:px-3"
                >
                  <div className="flex items-center gap-2">
                    {getFieldTypeIcon(field?.type || 'string')}
                    {field?.display_name || field?.label || fieldName}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </div>
                </Button>
              </ColumnHeaderDropdown>
            )
          },
          cell: ({ row, table }) => {
            const value = row.getValue(fieldName)

            // Determine if this is a local row (managed by component state) or API row (managed by server)
            const isLocalRow = externalOnAddRow && row.original.id?.startsWith('local_row_');
            const isApiRow = row.original._id;
            
            if (isLocalRow) {
              // Local row - use local state management
              return (
                <EditableCell
                  value={value}
                  field={field}
                  fieldName={fieldName}
                  rowId={row.original.id}
                  onUpdate={(newValue) => {
                    externalOnUpdateCell?.(row.original.id, fieldName, newValue);
                  }}
                  isLocalRow={true}
                />
              );
            } else if (isApiRow) {
              // API row - use API calls with version
              const rowId = row.original._id;
              const version = row.original.__meta?.version || 1;
              return (
                <EditableCell
                  value={value}
                  field={field}
                  fieldName={fieldName}
                  rowId={rowId}
                  onUpdate={() => {}} // No local update needed for API rows
                  isLocalRow={false}
                  rowOps={rowOps}
                  version={version}
                />
              );
            }

            return renderCellValue(value, field || { type: 'text', label: fieldName })
          },
        }
      })

    // Combined actions and add property column
    const actionsColumn: ColumnDef<any> = {
      id: "actions",
      header: () => (
        <PropertyTypeDropdown onSelectType={(type, fieldName) => {
          console.log('Selected property type:', type, 'with field name:', fieldName);
          
          // Use real API to add property
          const propertyName = fieldName || `field_${Date.now()}`;
          const backendType = type as FieldType;
          const propertyConfig = DEFAULT_PROPERTY_CONFIGS[backendType] || DEFAULT_PROPERTY_CONFIGS.string;
          
          propertyOps.addProperty({
            property_name: propertyName,
            property_config: {
              ...propertyConfig,
              type: backendType,
              display_name: propertyName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
            }
          });
        }}>
          <Button variant="ghost" size="sm" className="gap-2" disabled={propertyOps.isAdding}>
            <Plus className="h-4 w-4" />
            {propertyOps.isAdding ? 'Adding...' : 'Add property'}
          </Button>
        </PropertyTypeDropdown>
      ),
      enableHiding: false,
      size: 120, // Fixed width for add property button
      cell: ({ row }) => {
        const rowData = row.original

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => rowOps.deleteRow(rowData._id)}
                className="text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete row
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    }


    // Combine operational columns with data columns (no add property column)
    const allColumns = [...operationalColumns, ...fieldColumns, actionsColumn];
    
    console.log('🔧 Generated columns:', {
      total: allColumns.length,
      operational: operationalColumns.length,
      fieldColumns: fieldColumns.length,
      actions: 1,
      schemaProperties: Object.keys(schema?.properties || {}),
      displayOrder: schema?.ui?.display_order || []
    });
    
    return allColumns;
  }, [
    schema?.fields, 
    schema?.properties,
    schema?.ui?.display_order, 
    schema?.ui?.hidden_fields, 
    tableId, 
    onAddProperty
  ])

  
  const table = useReactTable({
    data: memoizedTableData, // Use memoized data instead of tableData?.results
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
    },
  })

  const handleBulkDelete = () => {
    const selectedRows = table.getFilteredSelectedRowModel().rows
    const rowIds = selectedRows.map(row => row.original._id)
    
    rowOps.bulkDeleteRows(rowIds)
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-red-600">Error Loading Table Data</CardTitle>
          <CardDescription>
            There was an error loading the table data. Please try again.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-red-600">{error.message}</p>
        </CardContent>
      </Card>
    )
  }

  // Show loading state to prevent rendering issues
  if (isLoading && !tableData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-sm text-muted-foreground">Loading table data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full space-y-4">
      {/* Header with filters and actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Search all columns..."
            value={globalFilter ?? ""}
            onChange={(event) => setGlobalFilter(String(event.target.value))}
            className="max-w-sm"
          />
          {Object.keys(rowSelection).length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkDelete}
              disabled={rowOps.isBulkDeleting}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete ({Object.keys(rowSelection).length})
            </Button>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {/* Export Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" disabled={exportCsv.isPending || exportJson.isPending || exportExcel.isPending}>
                <Download className="mr-2 h-4 w-4" />
                Export
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Export Format</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => exportCsv.mutate({})}
                disabled={exportCsv.isPending}
              >
                {exportCsv.isPending ? 'Exporting...' : 'Export as CSV'}
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => exportJson.mutate({})}
                disabled={exportJson.isPending}
              >
                {exportJson.isPending ? 'Exporting...' : 'Export as JSON'}
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => exportExcel.mutate({})}
                disabled={exportExcel.isPending}
              >
                {exportExcel.isPending ? 'Exporting...' : 'Export as Excel'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          {/* Columns Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                Columns <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  )
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {columns.map((_, j) => (
                    <TableCell key={j}>
                      <div className="h-4 bg-gray-200 rounded animate-pulse" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : memoizedTableData.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className={row.getIsSelected() ? "bg-blue-50 dark:bg-blue-950/50" : ""}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <EmptyStateRow 
                colSpan={columns.length} 
              />
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add Row Button */}
      <div className="flex items-center justify-start py-4">
        <Button
          onClick={handleAddRow}
          disabled={externalOnAddRow ? false : rowOps.isCreatingEmpty}
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Row
        </Button>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-2">
        <div className="text-muted-foreground flex-1 text-sm">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="flex items-center space-x-6 lg:space-x-8">
          <div className="flex w-[100px] items-center justify-center text-sm font-medium">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}, (prevProps, nextProps) => {
  // Custom comparison function for React.memo - be very specific to prevent infinite re-renders
  try {
    const sameTableId = prevProps.tableId === nextProps.tableId;
    const sameSchemaId = prevProps.schema?.table_id === nextProps.schema?.table_id;
    const sameVersion = prevProps.schema?.version === nextProps.schema?.version;
    const sameQuery = JSON.stringify(prevProps.initialQuery || {}) === JSON.stringify(nextProps.initialQuery || {});
    const sameCallbacks = prevProps.onAddProperty === nextProps.onAddProperty && 
                         prevProps.onAddRow === nextProps.onAddRow &&
                         prevProps.onUpdateCell === nextProps.onUpdateCell;
    return sameTableId && sameSchemaId && sameVersion && sameQuery && sameCallbacks;
  } catch (error) {
    // If comparison fails, re-render to be safe
    console.error('AdvancedDataTable memo comparison failed:', error);
    return false;
  }
});
