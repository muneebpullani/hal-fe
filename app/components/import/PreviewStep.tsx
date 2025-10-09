import React from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import type { ImportPreview } from '../../hooks/useFileImport';
import { FileText, BarChart3, Database } from 'lucide-react';

interface PreviewStepProps {
  preview: ImportPreview;
  fileName: string;
  onNext: () => void;
  onBack: () => void;
}

export function PreviewStep({ preview, fileName, onNext, onBack }: PreviewStepProps) {
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'text': return 'bg-gray-100 text-gray-800';
      case 'email': return 'bg-blue-100 text-blue-800';
      case 'number': return 'bg-green-100 text-green-800';
      case 'date': return 'bg-purple-100 text-purple-800';
      case 'boolean': return 'bg-orange-100 text-orange-800';
      case 'url': return 'bg-cyan-100 text-cyan-800';
      case 'select': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Preview Import Data</h3>
        <p className="text-sm text-muted-foreground">
          Review your data before importing
        </p>
      </div>

      {/* File Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            {fileName}
          </CardTitle>
          <CardDescription>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Database className="w-4 h-4" />
                {preview.totalRows.toLocaleString()} rows
              </span>
              <span className="flex items-center gap-1">
                <BarChart3 className="w-4 h-4" />
                {preview.columns.length} columns
              </span>
            </div>
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Column Types */}
      <Card>
        <CardHeader>
          <CardTitle>Detected Column Types</CardTitle>
          <CardDescription>
            We've automatically detected the data types for each column
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {preview.columns.map((column, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{column.originalName}</p>
                  <p className="text-xs text-muted-foreground">
                    Sample: {column.sampleValues.slice(0, 2).join(', ')}
                    {column.sampleValues.length > 2 && '...'}
                  </p>
                </div>
                <Badge className={getTypeColor(column.suggestedType)}>
                  {column.suggestedType}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Data Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Data Preview</CardTitle>
          <CardDescription>
            Showing first {Math.min(preview.data.length, 10)} rows of {preview.totalRows.toLocaleString()} total rows
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {preview.headers.map((header, index) => (
                    <TableHead key={index} className="min-w-[120px]">
                      <div className="space-y-1">
                        <div className="font-medium">{header}</div>
                        <Badge 
                          variant="outline" 
                          className={`text-xs ${getTypeColor(preview.columns[index]?.suggestedType || 'text')}`}
                        >
                          {preview.columns[index]?.suggestedType || 'text'}
                        </Badge>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {preview.data.slice(0, 10).map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {preview.headers.map((header, colIndex) => (
                      <TableCell key={colIndex} className="min-w-[120px]">
                        <div className="truncate max-w-[150px]" title={String(row[header] || '')}>
                          {String(row[header] || '')}
                        </div>
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {preview.data.length > 10 && (
            <p className="text-xs text-muted-foreground mt-2 text-center">
              ... and {(preview.totalRows - 10).toLocaleString()} more rows
            </p>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button onClick={onNext}>
          Continue to Mapping
        </Button>
      </div>
    </div>
  );
}
