import React, { useState, useMemo, useCallback } from 'react';
import { toast } from 'sonner';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  useReactTable,
} from '@tanstack/react-table';
import type {
  ColumnDef,
  SortingState,
  ColumnFiltersState,
  VisibilityState,
  ColumnResizeMode,
} from '@tanstack/react-table';
import { useEnhancedTableData, useEnhancedRowMutations, useDebouncedCellUpdate } from '../../hooks/api/useEnhancedTableData';
import { useEnhancedBulkOperations } from '../../hooks/api/useBulkOperations';
import { normalizeSelectOptions, validateSelectOptions } from '../../lib/api/tables';
import { BulkOperationsToolbar, BulkUpdateDialog, BulkCreateDialog } from './BulkOperationsToolbar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '../ui/dropdown-menu';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Checkbox } from '../ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  Plus,
  Trash2,
  ChevronDown,
  Text,
  Mail,
  Hash,
  Calendar,
  CheckSquare,
  Link as LinkIcon,
  List,
  Filter,
  ArrowUpDown,
  Group,
  Calculator,
  Snowflake,
  ArrowLeft as InsertLeft,
  ArrowRight as InsertRight,
  Settings,
  Type,
  ArrowUp,
  ArrowDown,
  Check,
  X,
} from 'lucide-react';

interface Field {
  id: string;
  name: string;
  type: 'text' | 'email' | 'number' | 'select' | 'date' | 'boolean' | 'url';
  label: string;
  required: boolean;
  showIcon?: boolean;
  sortable?: boolean;
  filterable?: boolean;
  // Canonical format for select options
  options?: Array<{ value: string; label: string }>;
  width: number;
}

interface TableRowData {
  id: string;
  [key: string]: any;
}

interface EnhancedEditableDataTableProps {
  tableId: string;
  fields: Field[];
  // Optional local data for new table creation (before API integration)
  localData?: TableRowData[];
  // Schema management callbacks
  onUpdateField?: (fieldId: string, property: keyof Field, value: any) => void;
  onAddField?: (type: Field['type']) => void;
  onRemoveField?: (fieldId: string) => void;
  onInsertFieldLeft?: (fieldId: string) => void;
  onInsertFieldRight?: (fieldId: string) => void;
  onResizeColumn?: (fieldId: string, width: number) => void;
  // Performance options
  enableCursorPagination?: boolean;
  cursorThreshold?: number;
  pageSize?: number;
}

const FIELD_TYPES = [
  { value: 'text', label: 'Text', icon: Text },
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'number', label: 'Number', icon: Hash },
  { value: 'select', label: 'Select', icon: List },
  { value: 'date', label: 'Date', icon: Calendar },
  { value: 'boolean', label: 'Checkbox', icon: CheckSquare },
  { value: 'url', label: 'URL', icon: LinkIcon },
];

export function EnhancedEditableDataTable({
  tableId,
  fields,
  localData,
  onUpdateField,
  onAddField,
  onRemoveField,
  onInsertFieldLeft,
  onInsertFieldRight,
  onResizeColumn,
  enableCursorPagination = true,
  cursorThreshold = 1000,
  pageSize = 50,
}: EnhancedEditableDataTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const [columnResizeMode] = useState<ColumnResizeMode>('onChange');
  
  // Bulk operations state
  const [showBulkUpdateDialog, setShowBulkUpdateDialog] = useState(false);
  const [showBulkCreateDialog, setShowBulkCreateDialog] = useState(false);
  
  // API Integration
  const {
    data: apiData,
    rows: apiRows,
    total,
    isLoading,
    isFetching,
    error,
    pageSize: currentPageSize,
    pageIndex,
    totalPages,
    hasNextPage,
    hasPreviousPage,
    usingCursorPagination,
    refetch
  } = useEnhancedTableData(tableId, {
    sorting,
    columnFilters,
    columnVisibility,
    enableCursorPagination,
    cursorThreshold,
    pageSize
  });
  
  const {
    createRow,
    updateRow,
    patchRow,
    deleteRow,
    bulkCreateRows,
    bulkUpdateRows,
    bulkDeleteRows,
    isCreating,
    isUpdating,
    isDeleting,
    isBulkCreating,
    isBulkUpdating,
    isBulkDeleting
  } = useEnhancedRowMutations(tableId);
  
  // Bulk operations
  const {
    bulkCreate,
    bulkUpdate,
    bulkDelete,
    cancelOperation,
    clearProgress,
    progress: bulkProgress,
    isRunning: isBulkRunning
  } = useEnhancedBulkOperations(tableId);
  
  // Use API data if available, otherwise fall back to local data
  const data = apiRows.length > 0 ? apiRows : localData || [];
  const [newOptionInputs, setNewOptionInputs] = useState<{[key: string]: string}>({});
  
  // Enhanced row management functions
  const addRow = useCallback(async () => {
    if (!tableId) {
      // For new tables, use local callback
      console.log('Add row - local mode');
      return;
    }
    
    try {
      const newRowData: any = {};
      fields.forEach(field => {
        newRowData[field.name] = getDefaultValue(field.type);
      });
      
      await createRow.mutateAsync({ data: newRowData });
      toast.success('Row added successfully');
    } catch (error) {
      console.error('Failed to add row:', error);
    }
  }, [tableId, fields, createRow]);
  
  const removeRow = useCallback(async (rowId: string) => {
    if (!tableId) {
      console.log('Remove row - local mode');
      return;
    }
    
    try {
      await deleteRow.mutateAsync(rowId);
      toast.success('Row deleted successfully');
    } catch (error) {
      console.error('Failed to delete row:', error);
    }
  }, [tableId, deleteRow]);
  
  const removeRows = useCallback(async (rowIds: string[]) => {
    if (!tableId) {
      console.log('Remove rows - local mode');
      return;
    }
    
    try {
      await bulkDeleteRows.mutateAsync({ rowIds });
      toast.success(`${rowIds.length} rows deleted successfully`);
    } catch (error) {
      console.error('Failed to delete rows:', error);
    }
  }, [tableId, bulkDeleteRows]);
  
  const updateCellValue = useCallback(async (rowId: string, fieldName: string, value: any) => {
    if (!tableId) {
      console.log('Update cell - local mode');
      return;
    }
    
    try {
      await patchRow.mutateAsync({
        rowId,
        data: { data: { [fieldName]: value } }
      });
    } catch (error) {
      console.error('Failed to update cell:', error);
    }
  }, [tableId, patchRow]);
  
  // Bulk operation handlers
  const handleBulkUpdate = useCallback(async (updates: Record<string, any>) => {
    if (!tableId) return;
    
    const selectedRowIds = Object.keys(rowSelection);
    if (selectedRowIds.length === 0) return;
    
    const bulkUpdates = selectedRowIds.map(rowId => ({
      rowId,
      data: updates
    }));
    
    try {
      await bulkUpdate(bulkUpdates, {
        chunkSize: 100,
        onProgress: (progress) => {
          console.log('Bulk update progress:', progress);
        }
      });
      
      setRowSelection({});
    } catch (error) {
      console.error('Bulk update failed:', error);
    }
  }, [tableId, rowSelection, bulkUpdate]);
  
  const handleBulkDelete = useCallback(async () => {
    if (!tableId) return;
    
    const selectedRowIds = Object.keys(rowSelection);
    if (selectedRowIds.length === 0) return;
    
    try {
      await bulkDelete(selectedRowIds, {
        chunkSize: 100,
        onProgress: (progress) => {
          console.log('Bulk delete progress:', progress);
        }
      });
      
      setRowSelection({});
    } catch (error) {
      console.error('Bulk delete failed:', error);
    }
  }, [tableId, rowSelection, bulkDelete]);
  
  const handleBulkCreate = useCallback(async (count: number, template: Record<string, any>) => {
    if (!tableId) return;
    
    const rows = Array(count).fill(null).map(() => ({
      data: { ...template }
    }));
    
    try {
      await bulkCreate(rows, {
        chunkSize: 100,
        onProgress: (progress) => {
          console.log('Bulk create progress:', progress);
        }
      });
    } catch (error) {
      console.error('Bulk create failed:', error);
    }
  }, [tableId, bulkCreate]);

  const getDefaultValue = (type: Field['type']) => {
    switch (type) {
      case 'boolean': return false;
      case 'number': return '';
      case 'date': return '';
      default: return '';
    }
  };

  const validateFieldValue = (value: any, type: Field['type'], fieldLabel: string): { isValid: boolean; errorMessage?: string } => {
    if (value === '' || value === null || value === undefined) {
      return { isValid: true };
    }

    switch (type) {
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isValidEmail = emailRegex.test(String(value));
        if (!isValidEmail) {
          toast.error(`Invalid email in ${fieldLabel}`, {
            description: 'Please enter a valid email address (e.g., user@example.com)',
          });
        }
        return isValidEmail 
          ? { isValid: true }
          : { isValid: false, errorMessage: 'Invalid email format' };
      
      case 'number':
        const num = Number(value);
        const isValidNumber = !isNaN(num) && isFinite(num);
        if (!isValidNumber) {
          toast.error(`Invalid number in ${fieldLabel}`, {
            description: 'Please enter a valid number',
          });
        }
        return isValidNumber
          ? { isValid: true }
          : { isValid: false, errorMessage: 'Must be a valid number' };
      
      case 'url':
        try {
          new URL(String(value));
          return { isValid: true };
        } catch {
          toast.error(`Invalid URL in ${fieldLabel}`, {
            description: 'Please enter a valid URL (e.g., https://example.com)',
          });
          return { isValid: false, errorMessage: 'Must be a valid URL' };
        }
      
      case 'date':
        const date = new Date(String(value));
        const isValidDate = !isNaN(date.getTime());
        if (!isValidDate) {
          toast.error(`Invalid date in ${fieldLabel}`, {
            description: 'Please enter a valid date',
          });
        }
        return isValidDate
          ? { isValid: true }
          : { isValid: false, errorMessage: 'Must be a valid date' };
      
      case 'boolean':
        return typeof value === 'boolean'
          ? { isValid: true }
          : { isValid: false, errorMessage: 'Must be true or false' };
      
      default:
        return { isValid: true };
    }
  };

  const renderCellEditor = (row: TableRowData, field: Field) => {
    const value = row[field.name] ?? getDefaultValue(field.type);
    const validation = validateFieldValue(value, field.type, field.label);
    
    switch (field.type) {
      case 'boolean':
        return (
          <div className="flex items-center px-1">
            <Checkbox
              checked={value}
              onCheckedChange={(checked) => onUpdateCell(row.id, field.name, checked)}
            />
          </div>
        );
      case 'select':
        // Use predefined options if available, otherwise generate from data
        const predefinedOptions = field.options || [];
        const dataValues = [...new Set(
          data
            .map(row => row[field.name])
            .filter(val => val && val.toString().trim() !== '')
            .map(val => val.toString())
        )].sort();
        
        // Combine predefined options with data values, avoiding duplicates
        const allOptions = [...predefinedOptions];
        dataValues.forEach(value => {
          if (!allOptions.some(opt => opt.value === value)) {
            allOptions.push({ value, label: value });
          }
        });

        const fieldKey = `${row.id}-${field.name}`;
        const newOptionValue = newOptionInputs[fieldKey] || '';

        const handleAddNewOption = () => {
          if (newOptionValue.trim()) {
            const newOption = {
              value: newOptionValue.trim().toLowerCase().replace(/[^a-z0-9]/g, '_'),
              label: newOptionValue.trim()
            };
            
            // Update the cell with the new value
            onUpdateCell(row.id, field.name, newOption.value);
            
            // If this is a schema field, update the field options
            if (onUpdateField && field.options) {
              const updatedOptions = [...field.options, newOption];
              onUpdateField(field.id, 'options', updatedOptions);
            }
            
            setNewOptionInputs(prev => ({ ...prev, [fieldKey]: '' }));
          }
        };

        const handleCancelNewOption = () => {
          setNewOptionInputs(prev => ({ ...prev, [fieldKey]: '' }));
        };

        return (
          <div className="w-full h-full flex items-center px-1 py-0.5">
            <Select
              value={value || ''}
              onValueChange={(val) => {
                if (val === '__add_new__') {
                  // Focus on the new option input
                  setNewOptionInputs(prev => ({ ...prev, [fieldKey]: '' }));
                } else {
                  onUpdateCell(row.id, field.name, val);
                }
              }}
            >
              <SelectTrigger className="border-0 shadow-none h-auto p-0 focus:ring-0 focus-visible:ring-0 bg-transparent [&>svg]:hidden">
                <div className="w-full text-left">
                  <span className={`text-sm ${value ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {value || 'Select...'}
                  </span>
                </div>
              </SelectTrigger>
              <SelectContent>
                {allOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
                
                {/* Add new option section */}
                <div className="border-t mt-1 pt-1">
                  {newOptionInputs[fieldKey] !== undefined ? (
                    <div className="flex items-center gap-1 px-2 py-1">
                      <Input
                        value={newOptionValue}
                        onChange={(e) => setNewOptionInputs(prev => ({ 
                          ...prev, 
                          [fieldKey]: e.target.value 
                        }))}
                        placeholder="New option..."
                        className="h-6 text-xs"
                        onKeyDown={(e) => {
                          e.stopPropagation();
                          if (e.key === 'Enter') {
                            handleAddNewOption();
                          } else if (e.key === 'Escape') {
                            handleCancelNewOption();
                          }
                        }}
                        autoFocus
                      />
                      <Button
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={handleAddNewOption}
                        disabled={!newOptionValue.trim()}
                      >
                        <Check className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                        onClick={handleCancelNewOption}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ) : (
                    <SelectItem value="__add_new__">
                      <div className="flex items-center gap-2">
                        <Plus className="w-3 h-3" />
                        <span>Add new option</span>
                      </div>
                    </SelectItem>
                  )}
                </div>
              </SelectContent>
            </Select>
          </div>
        );
      default:
        return (
          <div className="w-full h-full flex items-center px-1 py-0.5 overflow-hidden">
            <span
              className={`w-full text-sm cursor-text min-h-[1rem] overflow-hidden text-ellipsis whitespace-nowrap block ${
                !validation.isValid ? 'text-red-600 bg-red-50 rounded px-1' : 'text-foreground'
              }`}
              contentEditable
              suppressContentEditableWarning={true}
              onFocus={(e) => {
                e.currentTarget.classList.remove('text-ellipsis', 'whitespace-nowrap');
                e.currentTarget.style.whiteSpace = 'normal';
              }}
              onBlur={(e) => {
                const newValue = e.currentTarget.textContent || '';
                onUpdateCell(row.id, field.name, newValue);
                e.currentTarget.classList.add('text-ellipsis', 'whitespace-nowrap');
                e.currentTarget.style.whiteSpace = 'nowrap';
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.currentTarget.blur();
                }
              }}
              style={{
                outline: 'none',
                border: 'none',
                background: 'transparent',
                maxWidth: '100%'
              }}
              title={!validation.isValid ? validation.errorMessage : (value || '')}
            >
              {value || ''}
            </span>
          </div>
        );
    }
  };

  const ColumnOptionsDropdown = ({ field }: { field: Field }) => {
    const [localFieldName, setLocalFieldName] = useState(field.label);
    const [isOpen, setIsOpen] = useState(false);

    const handleSort = (direction: 'asc' | 'desc') => {
      setSorting([{ id: field.id, desc: direction === 'desc' }]);
    };

    const handleSaveFieldName = () => {
      if (localFieldName !== field.label) {
        onUpdateField(field.id, 'label', localFieldName);
      }
      setIsOpen(false);
    };

    return (
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-full w-full justify-start font-medium text-xs px-1"
          >
            <Text className="w-3 h-3 mr-2" />
            {field.label}
            <ChevronDown className="w-3 h-3 ml-auto" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <div className="px-3 py-2">
            <Input
              value={localFieldName}
              onChange={(e) => setLocalFieldName(e.target.value)}
              onBlur={handleSaveFieldName}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter') {
                  handleSaveFieldName();
                }
              }}
              className="h-8"
              placeholder="Property name"
            />
          </div>
          
          <DropdownMenuSeparator />

          {field.type === 'select' && (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                Edit property
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-64">
                <div className="px-2 py-2 space-y-2">
                  <div className="text-xs text-muted-foreground px-1">Options</div>
                  <div className="flex flex-wrap gap-2 px-1">
                    {((field.options ?? []) as string[]).length > 0 ? (
                      (field.options as string[]).map((opt, idx) => (
                        <span
                          key={`${opt}-${idx}`}
                          className="text-xs rounded-md bg-muted px-2 py-1"
                        >
                          {opt}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">No options yet</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 px-1">
                    <Input
                      placeholder="Add option"
                      className="h-8"
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        const target = e.currentTarget as HTMLInputElement;
                        if (e.key === 'Enter' && target.value.trim()) {
                          const next = [...(field.options ?? []), target.value.trim()];
                          onUpdateField(field.id, 'options', next);
                          target.value = '';
                        }
                      }}
                    />
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        const input = (e.currentTarget.previousSibling as HTMLInputElement);
                        if (input && input.value && input.value.trim()) {
                          const next = [...(field.options ?? []), input.value.trim()];
                          onUpdateField(field.id, 'options', next);
                          input.value = '';
                        }
                      }}
                    >
                      Add
                    </Button>
                  </div>
                </div>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          )}
          
          <DropdownMenuItem onClick={() => handleSort('asc')} className="flex items-center gap-2">
            <ArrowUp className="w-4 h-4" />
            <span>Sort ascending</span>
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={() => handleSort('desc')} className="flex items-center gap-2">
            <ArrowDown className="w-4 h-4" />
            <span>Sort descending</span>
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          
          <DropdownMenuItem onClick={() => onInsertFieldLeft(field.id)} className="flex items-center gap-2">
            <InsertLeft className="w-4 h-4" />
            <span>Insert left</span>
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={() => onInsertFieldRight(field.id)} className="flex items-center gap-2">
            <InsertRight className="w-4 h-4" />
            <span>Insert right</span>
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          
          <DropdownMenuItem 
            onClick={() => onRemoveField(field.id)} 
            className="flex items-center gap-2 text-red-600"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete property</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const columns: ColumnDef<TableRowData>[] = useMemo(() => {
    const fieldColumns: ColumnDef<TableRowData>[] = fields.map((field) => ({
      accessorKey: field.name,
      id: field.id,
      header: ({ header }) => (
        <div className="relative w-full">
          <ColumnOptionsDropdown field={field} />
          
          <div
            {...{
              onMouseDown: header.getResizeHandler(),
              onTouchStart: header.getResizeHandler(),
              className: `absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-500 hover:opacity-100 opacity-0 transition-opacity ${
                header.column.getIsResizing() ? 'bg-blue-500 opacity-100' : ''
              }`,
              style: {
                right: '-2px',
                transform: header.column.getIsResizing() ? 'translateX(0)' : '',
              },
            }}
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="relative overflow-hidden w-full">
          {renderCellEditor(row.original, field)}
        </div>
      ),
      enableSorting: field.sortable,
      enableColumnFilter: field.filterable,
      enableResizing: true,
      size: field.width,
      minSize: field.name === 'name' ? 150 : 120,
      maxSize: 600,
    }));

    fieldColumns.push({
      id: 'add-property',
      header: () => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-full w-full justify-start text-muted-foreground hover:text-foreground"
            >
              <Plus className="w-3 h-3 mr-2" />
              Add property
              <ChevronDown className="w-3 h-3 ml-auto" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {FIELD_TYPES.map((type) => (
              <DropdownMenuItem
                key={type.value}
                onClick={() => onAddField(type.value as Field['type'])}
                className="flex items-center gap-2"
              >
                <type.icon className="w-4 h-4" />
                <span>{type.label}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      cell: () => null,
      enableSorting: false,
      enableColumnFilter: false,
    });

    // Add selection column at the beginning
    fieldColumns.unshift({
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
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
      enableColumnFilter: false,
      enableResizing: false,
      size: 20,
      minSize: 20,
      maxSize: 20,
    });

    return fieldColumns;
  }, [fields]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    enableColumnResizing: true,
    enableRowSelection: true,
    columnResizeMode,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    defaultColumn: {
      size: 200,
      minSize: 120,
      maxSize: 600,
    },
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
    onColumnSizingChange: (updater) => {
      if (typeof updater === 'function') {
        const newSizing = updater(table.getState().columnSizing);
        Object.entries(newSizing).forEach(([columnId, size]) => {
          const field = fields.find(f => f.id === columnId);
          if (field && typeof size === 'number') {
            onResizeColumn(columnId, size);
          }
        });
      }
    },
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows;

  const handleBulkDelete = () => {
    const selectedRowIds = selectedRows.map(row => row.original.id);
    onRemoveRows(selectedRowIds);
    setRowSelection({});
    toast.success(`Deleted ${selectedRowIds.length} row${selectedRowIds.length === 1 ? '' : 's'}`);
  };

  return (
    <div className="w-full space-y-4">
      {/* Bulk Operations Toolbar */}
      <BulkOperationsToolbar
        selectedRows={Object.keys(rowSelection)}
        onBulkDelete={handleBulkDelete}
        onBulkUpdate={() => setShowBulkUpdateDialog(true)}
        onBulkCreate={() => setShowBulkCreateDialog(true)}
        onClearSelection={() => setRowSelection({})}
        progress={bulkProgress}
        isRunning={isBulkRunning}
        onCancel={cancelOperation}
        onDismissProgress={clearProgress}
      />
      
      <div className="overflow-x-auto w-full">
        <Table className="text-sm" style={{ minWidth: '800px' }}>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header, index) => (
                  <TableHead 
                    key={header.id}
                    className={`h-7 font-medium px-2 relative text-xs ${
                      header.id === 'select' 
                        ? 'w-5 px-0' 
                        : index === headerGroup.headers.length - 1 
                          ? '' 
                          : 'border-r border-border'
                    }`}
                    style={{
                      width: header.getSize(),
                      minWidth: header.getSize(),
                      maxWidth: header.getSize(),
                    }}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id} className="group">
                {row.getVisibleCells().map((cell, index) => (
                  <TableCell 
                    key={cell.id}
                    className={`py-1 relative overflow-hidden ${
                      cell.column.id === 'select' 
                        ? 'w-5 px-0' 
                        : index === row.getVisibleCells().length - 1 
                          ? 'px-2' 
                          : 'px-2 border-r border-border'
                    }`}
                    style={{
                      width: cell.column.getSize(),
                      minWidth: cell.column.getSize(),
                      maxWidth: cell.column.getSize(),
                    }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
            
            <TableRow>
              <TableCell 
                colSpan={columns.length} 
                className="h-9 text-center"
              >
                <Button
                  variant="ghost"
                  onClick={onAddRow}
                  className="h-8 text-muted-foreground hover:text-foreground"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add new row
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
      
      {/* Pagination Controls */}
      {tableId && totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>
              Showing {pageIndex * currentPageSize + 1} to {Math.min((pageIndex + 1) * currentPageSize, total)} of {total} rows
            </span>
            {usingCursorPagination && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                Cursor Pagination
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPageIndex(0)}
              disabled={pageIndex === 0}
            >
              First
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPageIndex(pageIndex - 1)}
              disabled={!hasPreviousPage}
            >
              Previous
            </Button>
            
            <span className="text-sm text-muted-foreground">
              Page {pageIndex + 1} of {totalPages}
            </span>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPageIndex(pageIndex + 1)}
              disabled={!hasNextPage}
            >
              Next
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPageIndex(totalPages - 1)}
              disabled={pageIndex === totalPages - 1}
            >
              Last
            </Button>
          </div>
        </div>
      )}
      
      {/* Loading indicator */}
      {isFetching && (
        <div className="flex items-center justify-center py-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
          <span className="ml-2 text-sm text-muted-foreground">Loading...</span>
        </div>
      )}
      
      {/* Error indicator */}
      {error && (
        <div className="flex items-center justify-center py-2 text-destructive">
          <span className="text-sm">Failed to load data: {error.message}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="ml-2"
          >
            Retry
          </Button>
        </div>
      )}
      
      {/* Bulk Operation Dialogs */}
      <BulkUpdateDialog
        isOpen={showBulkUpdateDialog}
        onClose={() => setShowBulkUpdateDialog(false)}
        onConfirm={handleBulkUpdate}
        selectedCount={Object.keys(rowSelection).length}
        fields={fields}
      />
      
      <BulkCreateDialog
        isOpen={showBulkCreateDialog}
        onClose={() => setShowBulkCreateDialog(false)}
        onConfirm={handleBulkCreate}
        fields={fields}
      />
    </div>
  );
}