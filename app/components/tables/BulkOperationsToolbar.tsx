import React, { useState } from 'react'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Separator } from '../ui/separator'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '../ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '../ui/dialog'
import {
  Trash2,
  Edit,
  Plus,
  MoreHorizontal,
  Download,
  Upload,
  Copy,
  Move,
  Settings
} from 'lucide-react'
import { BulkOperationProgressCard } from './BulkOperationProgress'
import type { BulkOperationProgress } from '../../hooks/api/useBulkOperations'

interface BulkOperationsToolbarProps {
  selectedRows: string[]
  onBulkDelete: () => void
  onBulkUpdate: () => void
  onBulkCreate: () => void
  onClearSelection: () => void
  onExport?: () => void
  onImport?: () => void
  onDuplicate?: () => void
  onMove?: () => void
  // Progress tracking
  progress?: BulkOperationProgress | null
  isRunning?: boolean
  onCancel?: () => void
  onDownloadErrors?: () => void
  onDismissProgress?: () => void
}

export function BulkOperationsToolbar({
  selectedRows,
  onBulkDelete,
  onBulkUpdate,
  onBulkCreate,
  onClearSelection,
  onExport,
  onImport,
  onDuplicate,
  onMove,
  progress,
  isRunning,
  onCancel,
  onDownloadErrors,
  onDismissProgress
}: BulkOperationsToolbarProps) {
  const [showProgress, setShowProgress] = useState(false)
  
  const selectedCount = selectedRows.length
  const hasSelection = selectedCount > 0
  
  if (!hasSelection && !isRunning && !progress) {
    return null
  }
  
  return (
    <div className="space-y-4">
      {/* Progress Card */}
      {progress && (
        <BulkOperationProgressCard
          progress={progress}
          onCancel={onCancel}
          onDownloadErrors={onDownloadErrors}
          onDismiss={onDismissProgress}
        />
      )}
      
      {/* Toolbar */}
      {hasSelection && (
        <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="text-sm">
              {selectedCount} row{selectedCount === 1 ? '' : 's'} selected
            </Badge>
            
            <Separator orientation="vertical" className="h-6" />
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onBulkUpdate}
                disabled={isRunning}
              >
                <Edit className="h-4 w-4 mr-1" />
                Update
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={onBulkDelete}
                disabled={isRunning}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" disabled={isRunning}>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuLabel>More Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  
                  {onDuplicate && (
                    <DropdownMenuItem onClick={onDuplicate}>
                      <Copy className="h-4 w-4 mr-2" />
                      Duplicate
                    </DropdownMenuItem>
                  )}
                  
                  {onMove && (
                    <DropdownMenuItem onClick={onMove}>
                      <Move className="h-4 w-4 mr-2" />
                      Move
                    </DropdownMenuItem>
                  )}
                  
                  {onExport && (
                    <DropdownMenuItem onClick={onExport}>
                      <Download className="h-4 w-4 mr-2" />
                      Export Selected
                    </DropdownMenuItem>
                  )}
                  
                  <DropdownMenuSeparator />
                  
                  <DropdownMenuItem onClick={onClearSelection}>
                    Clear Selection
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {onImport && (
              <Button
                variant="outline"
                size="sm"
                onClick={onImport}
                disabled={isRunning}
              >
                <Upload className="h-4 w-4 mr-1" />
                Import
              </Button>
            )}
            
            <Button
              variant="outline"
              size="sm"
              onClick={onBulkCreate}
              disabled={isRunning}
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Rows
            </Button>
          </div>
        </div>
      )}
      
      {/* Running Operation Indicator */}
      {isRunning && !progress && (
        <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <span className="text-sm text-blue-800">Processing bulk operation...</span>
          {onCancel && (
            <Button
              variant="outline"
              size="sm"
              onClick={onCancel}
              className="ml-auto text-blue-600 hover:text-blue-600"
            >
              Cancel
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

// Bulk update dialog component
export function BulkUpdateDialog({
  isOpen,
  onClose,
  onConfirm,
  selectedCount,
  fields
}: {
  isOpen: boolean
  onClose: () => void
  onConfirm: (updates: Record<string, any>) => void
  selectedCount: number
  fields: Array<{ id: string; name: string; type: string; label: string }>
}) {
  const [updates, setUpdates] = useState<Record<string, any>>({})
  
  const handleFieldUpdate = (fieldId: string, value: any) => {
    setUpdates(prev => ({
      ...prev,
      [fieldId]: value
    }))
  }
  
  const handleConfirm = () => {
    onConfirm(updates)
    setUpdates({})
    onClose()
  }
  
  const handleCancel = () => {
    setUpdates({})
    onClose()
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Bulk Update {selectedCount} Rows</DialogTitle>
          <DialogDescription>
            Update the selected fields for all {selectedCount} selected rows.
            Leave fields empty to skip updating them.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {fields.map(field => (
            <div key={field.id} className="space-y-2">
              <label className="text-sm font-medium">{field.label}</label>
              
              {field.type === 'boolean' ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={updates[field.id] || false}
                    onChange={(e) => handleFieldUpdate(field.id, e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm text-muted-foreground">
                    {updates[field.id] ? 'True' : 'False'}
                  </span>
                </div>
              ) : field.type === 'select' ? (
                <select
                  value={updates[field.id] || ''}
                  onChange={(e) => handleFieldUpdate(field.id, e.target.value)}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="">Skip this field</option>
                  {/* Add options here based on field configuration */}
                </select>
              ) : (
                <input
                  type={field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : 'text'}
                  value={updates[field.id] || ''}
                  onChange={(e) => handleFieldUpdate(field.id, e.target.value)}
                  placeholder={`Update ${field.label.toLowerCase()}...`}
                  className="w-full p-2 border rounded-md"
                />
              )}
            </div>
          ))}
        </div>
        
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleConfirm}>
            Update {selectedCount} Rows
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Bulk create dialog component
export function BulkCreateDialog({
  isOpen,
  onClose,
  onConfirm,
  fields
}: {
  isOpen: boolean
  onClose: () => void
  onConfirm: (count: number, template: Record<string, any>) => void
  fields: Array<{ id: string; name: string; type: string; label: string; required: boolean }>
}) {
  const [count, setCount] = useState(1)
  const [template, setTemplate] = useState<Record<string, any>>({})
  
  const handleFieldUpdate = (fieldId: string, value: any) => {
    setTemplate(prev => ({
      ...prev,
      [fieldId]: value
    }))
  }
  
  const handleConfirm = () => {
    onConfirm(count, template)
    setTemplate({})
    setCount(1)
    onClose()
  }
  
  const handleCancel = () => {
    setTemplate({})
    setCount(1)
    onClose()
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Bulk Create Rows</DialogTitle>
          <DialogDescription>
            Create multiple rows with the same template values.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Number of rows to create</label>
            <input
              type="number"
              min="1"
              max="1000"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value) || 1)}
              className="w-full p-2 border rounded-md"
            />
          </div>
          
          <div className="space-y-4 max-h-96 overflow-y-auto">
            <h4 className="text-sm font-medium">Template Values</h4>
            {fields.map(field => (
              <div key={field.id} className="space-y-2">
                <label className="text-sm font-medium">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                
                {field.type === 'boolean' ? (
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={template[field.id] || false}
                      onChange={(e) => handleFieldUpdate(field.id, e.target.checked)}
                      className="rounded"
                    />
                    <span className="text-sm text-muted-foreground">
                      {template[field.id] ? 'True' : 'False'}
                    </span>
                  </div>
                ) : field.type === 'select' ? (
                  <select
                    value={template[field.id] || ''}
                    onChange={(e) => handleFieldUpdate(field.id, e.target.value)}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="">Select value...</option>
                    {/* Add options here based on field configuration */}
                  </select>
                ) : (
                  <input
                    type={field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : 'text'}
                    value={template[field.id] || ''}
                    onChange={(e) => handleFieldUpdate(field.id, e.target.value)}
                    placeholder={`Enter ${field.label.toLowerCase()}...`}
                    className="w-full p-2 border rounded-md"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
        
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleConfirm}>
            Create {count} Row{count === 1 ? '' : 's'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
