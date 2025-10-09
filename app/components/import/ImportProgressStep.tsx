import React, { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { CheckCircle, AlertCircle, Loader2, Download, RefreshCw } from 'lucide-react';
import { useImportStatus } from '../../hooks/api/useImport';
import type { ImportStatus } from '../../lib/api/import';

interface ImportProgressStepProps {
  importJobId: string;
  onComplete: () => void;
  onRetry?: () => void;
}

export function ImportProgressStep({ importJobId, onComplete, onRetry }: ImportProgressStepProps) {
  const { data: status, isLoading, error } = useImportStatus(importJobId, true);

  useEffect(() => {
    if (status?.status === 'completed' || status?.status === 'failed') {
      // Auto-complete after a short delay to show the final status
      const timer = setTimeout(() => {
        onComplete();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [status?.status, onComplete]);

  const getStatusIcon = (status: ImportStatus) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-6 w-6 text-red-500" />;
      case 'cancelled':
        return <AlertCircle className="h-6 w-6 text-gray-500" />;
      default:
        return <Loader2 className="h-6 w-6 text-blue-500 animate-spin" />;
    }
  };

  const getStatusColor = (status: ImportStatus) => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'failed':
        return 'text-red-600';
      case 'cancelled':
        return 'text-gray-600';
      default:
        return 'text-blue-600';
    }
  };

  const getStatusMessage = (status: ImportStatus) => {
    switch (status) {
      case 'pending':
        return 'Import job is queued and waiting to start';
      case 'processing':
        return 'Import is in progress';
      case 'completed':
        return 'Import completed successfully';
      case 'failed':
        return 'Import failed with errors';
      case 'cancelled':
        return 'Import was cancelled';
      default:
        return 'Unknown status';
    }
  };

  const formatTime = (timestamp?: string) => {
    if (!timestamp) return 'N/A';
    return new Date(timestamp).toLocaleString();
  };

  const formatDuration = (startedAt?: string, completedAt?: string) => {
    if (!startedAt) return 'N/A';
    const start = new Date(startedAt);
    const end = completedAt ? new Date(completedAt) : new Date();
    const duration = Math.round((end.getTime() - start.getTime()) / 1000);
    
    if (duration < 60) return `${duration}s`;
    if (duration < 3600) return `${Math.floor(duration / 60)}m ${duration % 60}s`;
    return `${Math.floor(duration / 3600)}h ${Math.floor((duration % 3600) / 60)}m`;
  };

  if (isLoading && !status) {
    return (
      <div className="space-y-6 text-center py-8">
        <div className="space-y-4">
          <Loader2 className="w-16 h-16 text-blue-500 mx-auto animate-spin" />
          <div>
            <h3 className="text-lg font-semibold">Loading Import Status</h3>
            <p className="text-sm text-muted-foreground">
              Please wait while we fetch the import status...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="py-6">
          <div className="text-center space-y-4">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
            <div>
              <h3 className="text-lg font-semibold text-red-800">Failed to Load Status</h3>
              <p className="text-sm text-red-700">
                Unable to fetch import status. Please try again.
              </p>
            </div>
            {onRetry && (
              <Button variant="outline" onClick={onRetry}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!status) {
    return (
      <div className="space-y-6 text-center py-8">
        <div className="space-y-4">
          <AlertCircle className="w-16 h-16 text-gray-500 mx-auto" />
          <div>
            <h3 className="text-lg font-semibold">No Status Available</h3>
            <p className="text-sm text-muted-foreground">
              Unable to retrieve import status.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {getStatusIcon(status.status)}
            <span className={getStatusColor(status.status)}>
              {getStatusMessage(status.status)}
            </span>
          </CardTitle>
          <CardDescription>
            Import Job ID: {status.import_job_id}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{status.progress_percentage.toFixed(1)}%</span>
              </div>
              <Progress value={status.progress_percentage} className="h-2" />
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <p className="font-medium text-gray-900">Processed</p>
                <p className="text-blue-600">{status.rows_processed.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="font-medium text-gray-900">Successful</p>
                <p className="text-green-600">{status.rows_successful.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="font-medium text-gray-900">Failed</p>
                <p className="text-red-600">{status.rows_failed.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timing Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Timing Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <p className="font-medium text-gray-900">Started</p>
              <p className="text-gray-600">{formatTime(status.started_at)}</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-gray-900">Completed</p>
              <p className="text-gray-600">{formatTime(status.completed_at)}</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-gray-900">Duration</p>
              <p className="text-gray-600">{formatDuration(status.started_at, status.completed_at)}</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-gray-900">Estimated Completion</p>
              <p className="text-gray-600">{formatTime(status.estimated_completion)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Errors */}
      {status.errors.length > 0 && (
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-red-800 flex items-center space-x-2">
              <AlertCircle className="h-5 w-5" />
              <span>Import Errors ({status.errors.length})</span>
            </CardTitle>
            <CardDescription>
              Some rows failed to import. Review the errors below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {status.errors.slice(0, 10).map((error, index) => (
                <div key={index} className="border rounded-lg p-3 bg-red-50">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="text-xs">
                      Row {error.row_index}
                    </Badge>
                    <Badge variant="destructive" className="text-xs">
                      {error.error_code}
                    </Badge>
                  </div>
                  <p className="text-sm text-red-800 mb-2">{error.error_message}</p>
                  {error.field_errors && (
                    <div className="space-y-1">
                      {Object.entries(error.field_errors).map(([field, fieldError]) => (
                        <p key={field} className="text-xs text-red-700">
                          <span className="font-medium">{field}:</span> {fieldError}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {status.errors.length > 10 && (
                <p className="text-sm text-gray-600 text-center">
                  ... and {status.errors.length - 10} more errors
                </p>
              )}
            </div>
            
            {status.errors_csv_url && (
              <div className="mt-4 pt-4 border-t">
                <Button variant="outline" size="sm" asChild>
                  <a href={status.errors_csv_url} download>
                    <Download className="h-4 w-4 mr-2" />
                    Download Error Details
                  </a>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Success Message */}
      {status.status === 'completed' && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="py-6">
            <div className="text-center space-y-4">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <div>
                <h3 className="text-lg font-semibold text-green-800">Import Completed!</h3>
                <p className="text-sm text-green-700">
                  Successfully imported {status.rows_successful.toLocaleString()} rows.
                  {status.rows_failed > 0 && (
                    <span> {status.rows_failed.toLocaleString()} rows failed.</span>
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Failure Message */}
      {status.status === 'failed' && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-6">
            <div className="text-center space-y-4">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
              <div>
                <h3 className="text-lg font-semibold text-red-800">Import Failed</h3>
                <p className="text-sm text-red-700">
                  The import process encountered errors and could not complete.
                </p>
              </div>
              {onRetry && (
                <Button variant="outline" onClick={onRetry}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}