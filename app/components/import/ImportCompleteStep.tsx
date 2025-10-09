import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Separator } from '../ui/separator'
import { Alert, AlertDescription } from '../ui/alert'
import { 
  CheckCircle, 
  AlertCircle, 
  Download, 
  Eye, 
  BarChart3,
  Database,
  Clock,
  Zap,
  X
} from 'lucide-react'
import type { ImportStatusResponse } from '../../lib/api/tables'

interface ImportCompleteStepProps {
  importStatus: ImportStatusResponse
  onClose: () => void
  onImportComplete: (result: any) => void
}

export function ImportCompleteStep({
  importStatus,
  onClose,
  onImportComplete
}: ImportCompleteStepProps) {
  const [showErrorDetails, setShowErrorDetails] = useState(false)
  
  const { result, progress } = importStatus
  
  if (!result) {
    return (
      <div className="text-center space-y-4">
        <CheckCircle className="w-16 h-16 text-green-600 mx-auto" />
        <h3 className="text-lg font-semibold">Import Completed</h3>
        <p className="text-muted-foreground">Your data has been imported successfully!</p>
        <Button onClick={onClose}>Close</Button>
      </div>
    )
  }
  
  const successRate = progress.total_rows > 0 
    ? Math.round((result.successful_rows / progress.total_rows) * 100)
    : 0
  
  const hasErrors = result.failed_rows > 0
  const hasWarnings = result.warnings.length > 0
  
  const formatDuration = (seconds: number) => {
    if (seconds < 60) {
      return `${Math.round(seconds)} seconds`
    } else if (seconds < 3600) {
      return `${Math.round(seconds / 60)} minutes`
    } else {
      return `${Math.round(seconds / 3600)} hours`
    }
  }
  
  const formatProcessingSpeed = (rowsPerSecond: number) => {
    if (rowsPerSecond < 1) {
      return `${Math.round(rowsPerSecond * 60)} rows/minute`
    } else {
      return `${Math.round(rowsPerSecond)} rows/second`
    }
  }
  
  return (
    <div className="space-y-6">
      {/* Success Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mx-auto">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-green-600">Import Completed!</h3>
          <p className="text-muted-foreground">
            Your data has been successfully imported into the table
          </p>
        </div>
      </div>
      
      {/* Summary Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">
              {result.successful_rows.toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground">Rows Imported</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">
              {result.created_fields.length}
            </div>
            <div className="text-xs text-muted-foreground">Fields Created</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">
              {formatDuration(result.statistics.processing_time_seconds)}
            </div>
            <div className="text-xs text-muted-foreground">Processing Time</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">
              {formatProcessingSpeed(result.statistics.rows_per_second)}
            </div>
            <div className="text-xs text-muted-foreground">Processing Speed</div>
          </CardContent>
        </Card>
      </div>
      
      {/* Success Rate */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Import Success Rate
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span>Success Rate</span>
              <Badge variant={successRate >= 95 ? "default" : successRate >= 80 ? "secondary" : "destructive"}>
                {successRate}%
              </Badge>
            </div>
            <div className="flex justify-between">
              <span>Successful Rows</span>
              <span className="text-green-600 font-medium">{result.successful_rows.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Failed Rows</span>
              <span className="text-red-600 font-medium">{result.failed_rows.toLocaleString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Created Fields */}
      {result.created_fields.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              New Fields Created
            </CardTitle>
            <CardDescription>
              {result.created_fields.length} new fields were created during the import
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {result.created_fields.map((field, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                  <div>
                    <span className="font-medium">{field.field_label}</span>
                    <span className="text-sm text-muted-foreground ml-2">({field.field_name})</span>
                  </div>
                  <Badge variant="outline">{field.field_type}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Updated Fields */}
      {result.updated_fields.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Fields Updated
            </CardTitle>
            <CardDescription>
              {result.updated_fields.length} existing fields were updated
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {result.updated_fields.map((field, index) => (
                <div key={index} className="p-2 bg-muted rounded">
                  <div className="font-medium">{field.field_name}</div>
                  <div className="text-sm text-muted-foreground">
                    Changes: {field.changes.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Data Quality Report */}
      {result.data_quality_report && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Data Quality Report
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">
                  {result.data_quality_report.completeness_score}%
                </div>
                <div className="text-xs text-muted-foreground">Completeness</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-green-600">
                  {result.data_quality_report.consistency_score}%
                </div>
                <div className="text-xs text-muted-foreground">Consistency</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-purple-600">
                  {result.data_quality_report.accuracy_score}%
                </div>
                <div className="text-xs text-muted-foreground">Accuracy</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-orange-600">
                  {result.data_quality_report.overall_score}%
                </div>
                <div className="text-xs text-muted-foreground">Overall</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Warnings */}
      {hasWarnings && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              Warnings ({result.warnings.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {result.warnings.slice(0, 3).map((warning, index) => (
                <Alert key={index} variant="default">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium">{warning.message}</div>
                    <div className="text-sm text-muted-foreground">
                      Affected {warning.affected_rows.length} rows
                    </div>
                  </AlertDescription>
                </Alert>
              ))}
              {result.warnings.length > 3 && (
                <div className="text-sm text-muted-foreground text-center">
                  ... and {result.warnings.length - 3} more warnings
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Errors */}
      {hasErrors && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <X className="h-5 w-5 text-red-600" />
              Import Errors ({result.errors.length})
            </CardTitle>
            <CardDescription>
              {result.failed_rows} rows failed to import
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {result.errors.slice(0, 3).map((error, index) => (
                <Alert key={index} variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium">Row {error.row_index + 1}</div>
                    <div className="text-sm">{error.error_message}</div>
                    {error.field_errors && (
                      <div className="text-sm text-muted-foreground mt-1">
                        Field errors: {Object.keys(error.field_errors).join(', ')}
                      </div>
                    )}
                  </AlertDescription>
                </Alert>
              ))}
              {result.errors.length > 3 && (
                <div className="text-sm text-muted-foreground text-center">
                  ... and {result.errors.length - 3} more errors
                </div>
              )}
            </div>
            
            <div className="flex gap-2 mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowErrorDetails(!showErrorDetails)}
              >
                <Eye className="w-4 h-4 mr-2" />
                {showErrorDetails ? 'Hide' : 'Show'} All Errors
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Download Error Report
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Performance Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Performance Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-lg font-bold">
                {formatDuration(result.statistics.processing_time_seconds)}
              </div>
              <div className="text-xs text-muted-foreground">Total Time</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold">
                {formatProcessingSpeed(result.statistics.rows_per_second)}
              </div>
              <div className="text-xs text-muted-foreground">Processing Speed</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold">
                {Math.round(result.statistics.memory_usage_mb)} MB
              </div>
              <div className="text-xs text-muted-foreground">Memory Used</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold">
                {Math.round(result.statistics.cpu_usage_percent)}%
              </div>
              <div className="text-xs text-muted-foreground">CPU Usage</div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Action Buttons */}
      <div className="flex justify-center gap-4">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
        <Button onClick={() => onImportComplete(result)}>
          View Imported Data
        </Button>
      </div>
    </div>
  )
}

export default ImportCompleteStep
