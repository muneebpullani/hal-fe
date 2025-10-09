"use client"

import * as React from "react"
import { useState } from "react"
import { Plus, Trash2, GripVertical, Eye, EyeOff } from "lucide-react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { Textarea } from "../ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog"
import { Badge } from "../ui/badge"
// Define types locally to avoid import issues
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

interface CreateTableRequest {
  table_name: string;
  description: string;
  fields: Record<string, TableField>;
  ui: {
    display_order: string[];
    hidden_fields: string[];
    field_groups: Record<string, string[]>;
  };
  suggested_indexes: Array<{
    field: string;
    unique?: boolean;
    type?: string;
  }>;
}

interface UpdateTableRequest {
  description?: string;
  fields?: Record<string, TableField>;
  ui?: {
    display_order?: string[];
    hidden_fields?: string[];
    field_groups?: Record<string, string[]>;
  };
  suggested_indexes?: Array<{
    field: string;
    unique?: boolean;
    type?: string;
  }>;
}

interface TableSchemaManagerProps {
  tableId?: string;
  initialSchema?: {
    table_name: string;
    description?: string;
    fields: Record<string, TableField>;
    ui: {
      display_order: string[];
      hidden_fields?: string[];
      field_groups?: Record<string, string[]>;
    };
  };
  onSubmit: (data: CreateTableRequest | UpdateTableRequest) => void;
  isLoading?: boolean;
}

const FIELD_TYPES = [
  { value: 'string', label: 'Text' },
  { value: 'email', label: 'Email' },
  { value: 'number', label: 'Number' },
  { value: 'select', label: 'Select' },
  { value: 'date', label: 'Date' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'url', label: 'URL' },
]

export function TableSchemaManager({ 
  tableId, 
  initialSchema, 
  onSubmit, 
  isLoading = false 
}: TableSchemaManagerProps) {
  const [tableName, setTableName] = useState(initialSchema?.table_name || '')
  const [description, setDescription] = useState(initialSchema?.description || '')
  const [fields, setFields] = useState<Record<string, TableField>>(
    initialSchema?.fields || {}
  )
  const [fieldOrder, setFieldOrder] = useState<string[]>(
    initialSchema?.ui.display_order || []
  )
  const [hiddenFields, setHiddenFields] = useState<string[]>(
    initialSchema?.ui.hidden_fields || []
  )
  const [fieldGroups, setFieldGroups] = useState<Record<string, string[]>>(
    initialSchema?.ui.field_groups || {}
  )

  const [newFieldName, setNewFieldName] = useState('')
  const [newFieldType, setNewFieldType] = useState<TableField['type']>('text')
  const [newFieldLabel, setNewFieldLabel] = useState('')
  const [newFieldRequired, setNewFieldRequired] = useState(false)
  const [newFieldPlaceholder, setNewFieldPlaceholder] = useState('')
  const [newFieldOptions, setNewFieldOptions] = useState('')

  // Clean up fieldOrder to remove non-existent fields and add missing fields
  React.useEffect(() => {
    const validFieldNames = Object.keys(fields);
    const invalidFields = fieldOrder.filter(fieldName => !validFieldNames.includes(fieldName));
    const missingFields = validFieldNames.filter(fieldName => !fieldOrder.includes(fieldName));
    
    if (invalidFields.length > 0 || missingFields.length > 0) {
      console.warn('Fixing field order:', { 
        removing: invalidFields, 
        adding: missingFields,
        currentOrder: fieldOrder,
        availableFields: validFieldNames
      });
      
      // If no valid fields exist, clear the field order completely
      if (validFieldNames.length === 0) {
        console.warn('No valid fields found, clearing field order');
        setFieldOrder([]);
        return;
      }
      
      // Remove invalid fields and add missing fields
      const newFieldOrder = [
        ...fieldOrder.filter(fieldName => validFieldNames.includes(fieldName)),
        ...missingFields
      ];
      
      setFieldOrder(newFieldOrder);
    }
  }, [fields, fieldOrder]);

  const addField = () => {
    if (!newFieldName || !newFieldLabel) return

    const fieldOptions = newFieldType === 'select' && newFieldOptions
      ? newFieldOptions.split('\n').map(line => {
          const [value, label] = line.split(':').map(s => s.trim())
          return { value: value || label, label: label || value }
        })
      : undefined

    const newField: TableField = {
      type: newFieldType,
      required: newFieldRequired,
      display_name: newFieldLabel,
      description: null,
      query_metadata: null,
      max_length: null,
      min_value: null,
      max_value: null,
      indexed: false,
      validation_rules: null,
      added_at: new Date().toISOString(),
      added_by: 'current_user', // This should be replaced with actual user ID
      // Legacy fields for backward compatibility
      label: newFieldLabel,
      placeholder: newFieldPlaceholder || undefined,
      options: fieldOptions,
    }

    setFields(prev => ({ ...prev, [newFieldName]: newField }))
    setFieldOrder(prev => [...prev, newFieldName])
    
    // Reset form
    setNewFieldName('')
    setNewFieldLabel('')
    setNewFieldPlaceholder('')
    setNewFieldOptions('')
    setNewFieldRequired(false)
  }

  const removeField = (fieldName: string) => {
    setFields(prev => {
      const newFields = { ...prev }
      delete newFields[fieldName]
      return newFields
    })
    setFieldOrder(prev => prev.filter(name => name !== fieldName))
    setHiddenFields(prev => prev.filter(name => name !== fieldName))
  }

  const toggleFieldVisibility = (fieldName: string) => {
    setHiddenFields(prev => 
      prev.includes(fieldName)
        ? prev.filter(name => name !== fieldName)
        : [...prev, fieldName]
    )
  }

  const moveField = (fromIndex: number, toIndex: number) => {
    const newOrder = [...fieldOrder]
    const [movedField] = newOrder.splice(fromIndex, 1)
    newOrder.splice(toIndex, 0, movedField)
    setFieldOrder(newOrder)
  }

  const handleSubmit = () => {
    const data = {
      table_name: tableName,
      description,
      fields,
      ui: {
        display_order: fieldOrder,
        hidden_fields: hiddenFields,
        field_groups: fieldGroups,
      },
      suggested_indexes: Object.entries(fields)
        .filter(([_, field]) => field.required)
        .map(([fieldName, _]) => ({ field: fieldName, unique: false })),
    }

    onSubmit(data)
  }

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Table Information</CardTitle>
          <CardDescription>
            Configure the basic information for your table
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tableName">Table Name</Label>
            <Input
              id="tableName"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              placeholder="Enter table name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this table is for"
            />
          </div>
        </CardContent>
      </Card>

      {/* Add New Field */}
      <Card>
        <CardHeader>
          <CardTitle>Add Field</CardTitle>
          <CardDescription>
            Add a new column to your table
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fieldName">Field Name</Label>
              <Input
                id="fieldName"
                value={newFieldName}
                onChange={(e) => setNewFieldName(e.target.value)}
                placeholder="field_name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fieldLabel">Display Label</Label>
              <Input
                id="fieldLabel"
                value={newFieldLabel}
                onChange={(e) => setNewFieldLabel(e.target.value)}
                placeholder="Field Label"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fieldType">Field Type</Label>
              <Select value={newFieldType} onValueChange={(value: TableField['type']) => setNewFieldType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FIELD_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fieldPlaceholder">Placeholder</Label>
              <Input
                id="fieldPlaceholder"
                value={newFieldPlaceholder}
                onChange={(e) => setNewFieldPlaceholder(e.target.value)}
                placeholder="Enter placeholder text"
              />
            </div>
          </div>

          {newFieldType === 'select' && (
            <div className="space-y-2">
              <Label htmlFor="fieldOptions">Options (one per line, format: value: label)</Label>
              <Textarea
                id="fieldOptions"
                value={newFieldOptions}
                onChange={(e) => setNewFieldOptions(e.target.value)}
                placeholder="active: Active&#10;inactive: Inactive&#10;pending: Pending"
                rows={3}
              />
            </div>
          )}

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="fieldRequired"
              checked={newFieldRequired}
              onChange={(e) => setNewFieldRequired(e.target.checked)}
            />
            <Label htmlFor="fieldRequired">Required field</Label>
          </div>

          <Button onClick={addField} disabled={!newFieldName || !newFieldLabel}>
            <Plus className="mr-2 h-4 w-4" />
            Add Field
          </Button>
        </CardContent>
      </Card>

      {/* Field Management */}
      <Card>
        <CardHeader>
          <CardTitle>Fields</CardTitle>
          <CardDescription>
            Manage your table fields and their order
          </CardDescription>
        </CardHeader>
        <CardContent>
          {Object.keys(fields).length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No fields defined yet.</p>
              <p className="text-sm mt-1">Use the "Add Field" form above to create your first field.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {(fieldOrder.length > 0 ? fieldOrder : Object.keys(fields)).map((fieldName, index) => {
              const field = fields[fieldName]
              const isHidden = hiddenFields.includes(fieldName)
              
              // Skip if field doesn't exist
              if (!field) {
                console.warn(`Field "${fieldName}" not found in fields object`);
                return null;
              }
              
              return (
                <div
                  key={fieldName}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{field.display_name || field.label || fieldName}</div>
                      <div className="text-sm text-muted-foreground">
                        {fieldName} • {field.type} {field.required && '• Required'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleFieldVisibility(fieldName)}
                    >
                      {isHidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeField(fieldName)}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex justify-end">
        <Button onClick={handleSubmit} disabled={isLoading || !tableName || fieldOrder.length === 0}>
          {isLoading ? 'Saving...' : tableId ? 'Update Table' : 'Create Table'}
        </Button>
      </div>
    </div>
  )
}
