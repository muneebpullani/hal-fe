import React from 'react'
import { Progress } from '../ui/progress'
import { Button } from '../ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { AlertCircle, CheckCircle, Clock, X, Download } from 'lucide-react'
import type { BulkOperationProgress } from './useBulkOperations'

interface BulkOperationProgressProps {
  progress: BulkOperationProgress
  onCancel?: () => void
  onDownloadErrors?: () => void
  onDismiss?: () => void
}

export function BulkOperationProgressCard({
  progress,
  onCancel,
  onDownloadErrors,
  onDismiss
}: BulkOperationProgressProps) {
  const progressPercentage = Math.round((progress.processedRows / progress.totalRows) * 100)
  const successRate = progress.processedRows > 0 
    ? Math.round((progress.successfulRows / progress.processedRows) * 100)
    : 0
  
  const isComplete = progress.isComplete
  const hasErrors = progress.errors.length > 0
  
  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg">
              {isComplete ? 'Bulk Operation Complete' : 'Processing Bulk Operation'}
            </CardTitle>
            {isComplete ? (
              <CheckCircle className="h-5 w-5 text-green-600" />
            ) : (
              <Clock className="h-5 w-5 text-blue-600" />
            )}
          </div>
          
          {!isComplete && onCancel && (
            <Button
              variant="outline"
              size="sm"
              onClick={onCancel}
              className="text-destructive hover:text-destructive"
            >
              <X className="h-4 w-4 mr-1" />
              Cancel
            </Button>
          )}
          
          {isComplete && onDismiss && (
            <Button
              variant="outline"
              size="sm"
              onClick={onDismiss}
            >
              Dismiss
            </Button>
          )}
        </div>
        
        <CardDescription>
          {isComplete 
            ? `Processed ${progress.totalRows} rows in ${progress.totalChunks} chunks`
            : `Processing chunk ${progress.currentChunk} of ${progress.totalChunks}`
          }
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress</span>
            <span>{progressPercentage}%</span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </div>
        
        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {progress.processedRows}
            </div>
            <div className="text-xs text-muted-foreground">Processed</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {progress.successfulRows}
            </div>
            <div className="text-xs text-muted-foreground">Successful</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {progress.failedRows}
            </div>
            <div className="text-xs text-muted-foreground">Failed</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {successRate}%
            </div>
            <div className="text-xs text-muted-foreground">Success Rate</div>
          </div>
        </div>
        
        {/* Error Summary */}
        {hasErrors && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <span className="text-sm font-medium">Errors Found</span>
              <Badge variant="destructive" className="text-xs">
                {progress.errors.length}
              </Badge>
            </div>
            
            <div className="max-h-32 overflow-y-auto space-y-1">
              {progress.errors.slice(0, 5).map((error, index) => (
                <div key={index} className="text-xs text-muted-foreground bg-muted p-2 rounded">
                  <div className="font-medium">Row {error.row_index + 1}</div>
                  <div>{error.error_message}</div>
                  {error.field_errors && (
                    <div className="text-red-600">
                      {Object.entries(error.field_errors).map(([field, message]) => (
                        <div key={field}>{field}: {message}</div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              
              {progress.errors.length > 5 && (
                <div className="text-xs text-muted-foreground text-center py-1">
                  ... and {progress.errors.length - 5} more errors
                </div>
              )}
            </div>
            
            {onDownloadErrors && (
              <Button
                variant="outline"
                size="sm"
                onClick={onDownloadErrors}
                className="w-full"
              >
                <Download className="h-4 w-4 mr-2" />
                Download Error Report
              </Button>
            )}
          </div>
        )}
        
        {/* Completion Message */}
        {isComplete && (
          <div className="text-center space-y-2">
            {hasErrors ? (
              <div className="text-amber-600 text-sm">
                Operation completed with {progress.failedRows} errors
              </div>
            ) : (
              <div className="text-green-600 text-sm">
                All {progress.successfulRows} rows processed successfully
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// Compact progress indicator for smaller spaces
export function BulkOperationProgressCompact({
  progress,
  onCancel
}: {
  progress: BulkOperationProgress
  onCancel?: () => void
}) {
  const progressPercentage = Math.round((progress.processedRows / progress.totalRows) * 100)
  
  return (
    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
      <div className="flex-1 space-y-1">
        <div className="flex justify-between text-sm">
          <span>Processing {progress.totalRows} rows</span>
          <span>{progressPercentage}%</span>
        </div>
        <Progress value={progressPercentage} className="h-1" />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{progress.successfulRows} successful</span>
          <span>{progress.failedRows} failed</span>
        </div>
      </div>
      
      {onCancel && !progress.isComplete && (
        <Button
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="text-destructive hover:text-destructive"
        >
          <X className="h-3 w-3" />
        </Button>
      )}
    </div>
  )
}

// Error details modal component
export function BulkOperationErrorDetails({
  errors,
  isOpen,
  onClose
}: {
  errors: BulkOperationProgress['errors']
  isOpen: boolean
  onClose: () => void
}) {
  if (!isOpen) return null
  
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl max-h-[80vh] overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Error Details</CardTitle>
            <Button variant="outline" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <CardDescription>
            {errors.length} errors occurred during the bulk operation
          </CardDescription>
        </CardHeader>
        
        <CardContent className="overflow-y-auto max-h-96">
          <div className="space-y-3">
            {errors.map((error, index) => (
              <div key={index} className="border rounded-lg p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">Row {error.row_index + 1}</Badge>
                  <Badge variant="destructive">{error.error_code}</Badge>
                </div>
                
                <div className="text-sm font-medium">{error.error_message}</div>
                
                {error.field_errors && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-muted-foreground">Field Errors:</div>
                    {Object.entries(error.field_errors).map(([field, message]) => (
                      <div key={field} className="text-xs text-red-600">
                        <span className="font-medium">{field}:</span> {message}
                      </div>
                    ))}
                  </div>
                )}
                
                {error.data && (
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-muted-foreground">Data:</div>
                    <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                      {JSON.stringify(error.data, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
