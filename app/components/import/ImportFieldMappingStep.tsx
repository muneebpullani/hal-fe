import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { ArrowLeft, ArrowRight, Plus, AlertCircle, CheckCircle } from 'lucide-react';
import type { ImportPreviewResponse, DetectedFieldType } from '../../lib/api/import';

interface ImportFieldMappingStepProps {
  preview: ImportPreviewResponse;
  existingFields: Array<{ id: string; name: string; type: string; label: string }>;
  onCreateField: (originalName: string, type: string) => string;
  onNext: (mapping: Record<string, string>) => void;
  onBack: () => void;
}

export function ImportFieldMappingStep({ 
  preview, 
  existingFields, 
  onCreateField, 
  onNext, 
  onBack 
}: ImportFieldMappingStepProps) {
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [unmappedFields, setUnmappedFields] = useState<string[]>([]);

  // Initialize mapping with suggested mapping
  useEffect(() => {
    setMapping(preview.suggested_mapping);
    
    // Find unmapped fields
    const mapped = Object.values(preview.suggested_mapping);
    const unmapped = preview.detected_fields
      .map(field => field.field_name)
      .filter(fieldName => !mapped.includes(fieldName));
    setUnmappedFields(unmapped);
  }, [preview]);

  const handleMappingChange = (sourceField: string, targetField: string) => {
    const newMapping = { ...mapping };
    
    if (targetField === '__clear__' || !targetField || targetField.trim() === '') {
      // Remove mapping if clear is selected or empty value
      delete newMapping[sourceField];
    } else {
      newMapping[sourceField] = targetField;
    }
    
    setMapping(newMapping);
    
    // Update unmapped fields
    const mapped = Object.values(newMapping);
    const unmapped = preview.detected_fields
      .map(field => field.field_name)
      .filter(fieldName => !mapped.includes(fieldName));
    setUnmappedFields(unmapped);
  };

  const handleCreateField = (sourceField: string) => {
    const detectedField = preview.detected_fields.find(f => f.field_name === sourceField);
    if (!detectedField) return;

    // Map detected type to our field type
    const fieldType = mapDetectedTypeToFieldType(detectedField.detected_type);
    const newFieldId = onCreateField(sourceField, fieldType);
    
    // Auto-map the new field
    handleMappingChange(sourceField, newFieldId);
  };

  const mapDetectedTypeToFieldType = (detectedType: string): string => {
    switch (detectedType.toLowerCase()) {
      case 'email': return 'email';
      case 'number': return 'number';
      case 'date': return 'date';
      case 'boolean': return 'boolean';
      case 'url': return 'url';
      default: return 'text';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'string': return 'bg-blue-100 text-blue-800';
      case 'number': return 'bg-green-100 text-green-800';
      case 'email': return 'bg-purple-100 text-purple-800';
      case 'date': return 'bg-orange-100 text-orange-800';
      case 'boolean': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleNext = () => {
    // Validate that all fields are mapped
    const allMapped = preview.detected_fields.every(field => mapping[field.field_name]);
    if (!allMapped) {
      alert('Please map all fields before continuing');
      return;
    }
    
    onNext(mapping);
  };

  return (
    <div className="space-y-6">
      {/* Mapping Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="py-4">
          <div className="flex items-center space-x-2 text-blue-800">
            <CheckCircle className="h-4 w-4" />
            <span className="text-sm font-medium">Field Mapping</span>
          </div>
          <p className="text-sm text-blue-700 mt-1">
            Map each field from your file to a field in your table. You can create new fields or use existing ones.
          </p>
        </CardContent>
      </Card>

      {/* Field Mappings */}
      <Card>
        <CardHeader>
          <CardTitle>Map Fields</CardTitle>
          <CardDescription>
            Connect your file fields to table fields
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {preview.detected_fields.map((field) => (
              <div key={field.field_name} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium text-gray-900">{field.field_name}</h4>
                    <Badge className={getTypeColor(field.detected_type)}>
                      {field.detected_type}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      ({Math.round(field.confidence * 100)}% confidence)
                    </span>
                  </div>
                  {mapping[field.field_name] ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-500" />
                  )}
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <Select
                      value={mapping[field.field_name] || undefined}
                      onValueChange={(value) => handleMappingChange(field.field_name, value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select target field" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__clear__">-- Clear selection --</SelectItem>
                        {existingFields.map((tableField) => (
                          <SelectItem key={tableField.id} value={tableField.id}>
                            <div className="flex items-center space-x-2">
                              <span>{tableField.label}</span>
                              <Badge variant="outline" className="text-xs">
                                {tableField.type}
                              </Badge>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCreateField(field.field_name)}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Create Field
                  </Button>
                </div>

                {/* Sample values */}
                <div className="mt-2">
                  <p className="text-xs text-gray-600 mb-1">Sample values:</p>
                  <div className="flex flex-wrap gap-1">
                    {field.sample_values.slice(0, 3).map((value, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {value}
                      </Badge>
                    ))}
                    {field.sample_values.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{field.sample_values.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Unmapped Fields Warning */}
      {unmappedFields.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="py-4">
            <div className="flex items-center space-x-2 text-yellow-800">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm font-medium">Unmapped Fields</span>
            </div>
            <p className="text-sm text-yellow-700 mt-1">
              The following fields are not mapped and will be skipped: {unmappedFields.join(', ')}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Import Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Import Summary</CardTitle>
          <CardDescription>
            Review your import configuration
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <p className="font-medium text-gray-900">Total Fields</p>
              <p className="text-gray-600">{preview.detected_fields.length}</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-gray-900">Mapped Fields</p>
              <p className="text-green-600">{Object.keys(mapping).filter(key => mapping[key]).length}</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-gray-900">Estimated Rows</p>
              <p className="text-gray-600">{preview.total_rows_estimated.toLocaleString()}</p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-gray-900">Valid Rows</p>
              <p className="text-green-600">{preview.validation_summary.valid_rows.toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Preview
        </Button>
        <Button onClick={handleNext}>
          Start Import
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
