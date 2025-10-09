import React, { useCallback } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Upload, File, AlertCircle, CheckCircle } from 'lucide-react';
import { ImportUtils } from '../../lib/api/import';

interface FileUploadStepProps {
  onFileSelect: (file: File) => void;
  error?: string;
  isLoading?: boolean;
  acceptedFormats?: string[];
  maxSize?: number;
}

export function FileUploadStep({ 
  onFileSelect, 
  error, 
  isLoading = false,
  acceptedFormats = ['.csv', '.tsv', '.json', '.docx'],
  maxSize = 50 * 1024 * 1024 // 50MB
}: FileUploadStepProps) {
  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file
    const validation = ImportUtils.validateFile(file);
    if (!validation.isValid) {
      // We'll let the parent component handle the error
      return;
    }

    onFileSelect(file);
  }, [onFileSelect]);

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (!file) return;

    const validation = ImportUtils.validateFile(file);
    if (!validation.isValid) {
      return;
    }

    onFileSelect(file);
  }, [onFileSelect]);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  }, []);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card className="border-dashed border-2 border-gray-300 hover:border-gray-400 transition-colors">
        <CardContent className="py-12">
          <div
            className="flex flex-col items-center justify-center space-y-4 cursor-pointer"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <div className="p-4 bg-gray-100 rounded-full">
              <Upload className="h-8 w-8 text-gray-600" />
            </div>
            
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold text-gray-900">
                Drop your file here or click to browse
              </h3>
              <p className="text-sm text-gray-600">
                Supported formats: {acceptedFormats.join(', ')}
              </p>
              <p className="text-xs text-gray-500">
                Maximum file size: {formatSize(maxSize)}
              </p>
            </div>

            <input
              type="file"
              accept={acceptedFormats.join(',')}
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
              disabled={isLoading}
            />
            
            <Button
              variant="outline"
              onClick={() => document.getElementById('file-upload')?.click()}
              disabled={isLoading}
            >
              <File className="h-4 w-4 mr-2" />
              Choose File
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-4">
            <div className="flex items-center space-x-2 text-red-800">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm font-medium">Error</span>
            </div>
            <p className="text-sm text-red-700 mt-1">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {isLoading && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="py-4">
            <div className="flex items-center space-x-2 text-blue-800">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="text-sm font-medium">Processing file...</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Removed Supported Formats card per request */}
    </div>
  );
}