import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { ScrollArea, ScrollBar } from '../ui/scroll-area';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { ArrowLeft, FileText, AlertCircle, CheckCircle, Upload, Edit2, Edit3 } from 'lucide-react';
import type { ImportPreviewResponse } from '../../lib/api/import';

interface FieldSchema {
  originalName: string;
  fieldName: string;
  type: string;
  confidence: number;
  sampleValues: string[];
  validationErrors: string[];
}

interface ImportPreviewStepProps {
  preview: ImportPreviewResponse;
  fileName: string;
  tableName: string;
  tableDescription: string;
  onTableNameChange: (name: string) => void;
  onTableDescriptionChange: (description: string) => void;
  onImport: (fieldSchemas: FieldSchema[]) => void;
  onBack: () => void;
}

// Helper function to map detected types to API types (defined outside component to avoid hoisting issues)
const mapDetectedTypeToAPIType = (detectedType: string): string => {
  switch (detectedType.toLowerCase()) {
    case 'email': return 'email';
    case 'number': return 'number';
    case 'date': return 'date';
    case 'boolean': return 'boolean';
    case 'url': return 'url';
    default: return 'string';
  }
};

export function ImportPreviewStep({ 
  preview, 
  fileName, 
  tableName, 
  tableDescription, 
  onTableNameChange, 
  onTableDescriptionChange, 
  onImport, 
  onBack 
}: ImportPreviewStepProps) {
  // Initialize field schemas from preview
  const [fieldSchemas, setFieldSchemas] = useState<FieldSchema[]>(() =>
    preview.detected_fields.map(field => ({
      originalName: field.field_name,
      fieldName: field.field_name,
      type: mapDetectedTypeToAPIType(field.detected_type),
      confidence: field.confidence,
      sampleValues: field.sample_values,
      validationErrors: field.validation_errors,
    }))
  );

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const availableTypes = [
    { value: 'string', label: 'Text' },
    { value: 'number', label: 'Number' },
    { value: 'email', label: 'Email' },
    { value: 'date', label: 'Date' },
    { value: 'boolean', label: 'Boolean' },
    { value: 'url', label: 'URL' },
  ];

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'string': return 'bg-blue-100 text-blue-800';
      case 'number': return 'bg-green-100 text-green-800';
      case 'email': return 'bg-purple-100 text-purple-800';
      case 'date': return 'bg-orange-100 text-orange-800';
      case 'boolean': return 'bg-gray-100 text-gray-800';
      case 'url': return 'bg-cyan-100 text-cyan-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-600';
    if (confidence >= 0.7) return 'text-yellow-600';
    return 'text-red-600';
  };

  const handleFieldNameChange = (index: number, newName: string) => {
    setFieldSchemas(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], fieldName: newName };
      return updated;
    });
  };

  const handleFieldTypeChange = (index: number, newType: string) => {
    setFieldSchemas(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], type: newType };
      return updated;
    });
  };

  const handleImport = () => {
    onImport(fieldSchemas);
  };

  // Limit number of rows in preview but allow ALL columns with horizontal scrolling
  const MAX_ROWS = 10;
  const tableFields = fieldSchemas;
  const minTableWidthPx = Math.max(tableFields.length * 160, 900);
  const visibleRows = (preview.preview_rows || []).slice(0, MAX_ROWS);

  return (
    <div className="space-y-6 overflow-x-visible">
      {/* File Information */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span className="truncate" title={fileName}>File Preview: {fileName}</span>
          </CardTitle>
          <CardDescription className="text-sm">
            Review the detected fields and data before proceeding
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          {/* Table Name and Description */}
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-900 flex items-center gap-2">
                <Edit3 className="h-3 w-3" />
                Table Name
              </label>
              <Input
                value={tableName}
                onChange={(e) => onTableNameChange(e.target.value)}
                placeholder="Enter table name"
                className="h-8"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-900 flex items-center gap-2">
                <Edit3 className="h-3 w-3" />
                Table Description
              </label>
              <Textarea
                value={tableDescription}
                onChange={(e) => onTableDescriptionChange(e.target.value)}
                placeholder="Enter table description (optional)"
                className="min-h-[60px] resize-none"
                rows={2}
              />
            </div>
          </div>
          
          {/* File Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-900">File Size</p>
              <p className="text-sm text-gray-600">{formatSize(preview.file_info.size_bytes)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-900">Estimated Rows</p>
              <p className="text-sm text-gray-600">{preview.total_rows_estimated.toLocaleString()}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-900">Valid Rows</p>
              <p className="text-sm text-green-600">{preview.validation_summary.valid_rows.toLocaleString()}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-gray-900">Invalid Rows</p>
              <p className="text-sm text-red-600">{preview.validation_summary.invalid_rows.toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Field Schema Editor */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Edit2 className="h-4 w-4" />
            Configure Table Schema
          </CardTitle>
          <CardDescription className="text-sm">
            Edit field names and types before importing
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {fieldSchemas.map((field, index) => (
              <div key={index} className="border rounded-md p-3">
                <div className="flex flex-wrap items-start gap-3">
                  {/* Field Name Input */}
                  <div className="w-[280px] space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Field Name
                    </label>
                    <Input
                      value={field.fieldName}
                      onChange={(e) => handleFieldNameChange(index, e.target.value)}
                      placeholder="Enter field name"
                      className="h-9 w-full"
                    />
                  </div>

                  {/* Field Type Selector */}
                  <div className="w-[140px] space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      Type
                    </label>
                    <Select
                      value={field.type}
                      onValueChange={(value) => handleFieldTypeChange(index, value)}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {availableTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Sample Values */}
                <div className="mt-2">
                  <p className="text-xs text-muted-foreground mb-1.5">Sample values:</p>
                  <div className="flex flex-wrap gap-1">
                    {field.sampleValues.slice(0, 5).map((value, i) => (
                      <Badge key={i} variant="outline" className="text-xs font-normal">
                        {value}
                      </Badge>
                    ))}
                    {field.sampleValues.length > 5 && (
                      <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                        +{field.sampleValues.length - 5} more
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Validation Errors */}
                {field.validationErrors.length > 0 && (
                  <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded-sm">
                    <div className="flex items-start gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5 text-amber-600 mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-amber-800 font-medium">
                          {field.validationErrors.length} warning{field.validationErrors.length > 1 ? 's' : ''}
                        </p>
                        <p className="text-xs text-amber-700 mt-0.5">
                          {field.validationErrors[0]}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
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
            Showing first {visibleRows.length} of {preview.preview_rows.length} rows
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="border-t">
            <div className="overflow-x-auto">
              <Table className="w-full">
                <TableHeader>
                  <TableRow>
                    {tableFields.map((field) => (
                      <TableHead key={field.originalName} className="min-w-[160px] whitespace-nowrap px-4 py-3">
                        <div className="flex items-center space-x-1 whitespace-nowrap">
                          <span>{field.fieldName}</span>
                          <Badge className={`text-xs ${getTypeColor(field.type)}`}>
                            {field.type}
                          </Badge>
                        </div>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleRows.map((row, rowIndex) => (
                    <TableRow key={rowIndex}>
                      {tableFields.map((field) => (
                        <TableCell key={field.originalName} className="max-w-[240px] truncate whitespace-nowrap px-4 py-3">
                          {row[field.originalName] || '-'}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div className="flex items-center gap-3">
          <div className="text-sm text-muted-foreground">
            {fieldSchemas.length} field{fieldSchemas.length !== 1 ? 's' : ''} ready to import
          </div>
          <Button onClick={handleImport} size="lg">
            <Upload className="h-4 w-4 mr-2" />
            Import Data
          </Button>
        </div>
      </div>
    </div>
  );
}







