import React from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import type { ImportPreview } from '../../hooks/useFileImport';
import { Plus, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';

// Import the Field interface from our table create component
interface Field {
  id: string;
  name: string;
  type: 'text' | 'email' | 'number' | 'select' | 'date' | 'boolean' | 'url';
  label: string;
  required: boolean;
  width: number;
}

interface MappingStepProps {
  preview: ImportPreview;
  existingFields: Field[];
  onUpdateMapping: (originalName: string, mappedFieldId: string | undefined) => void;
  onCreateField: (originalName: string, type: Field['type']) => void;
  onNext: () => void;
  onBack: () => void;
}

export function MappingStep({ 
  preview, 
  existingFields, 
  onUpdateMapping, 
  onCreateField,
  onNext, 
  onBack 
}: MappingStepProps) {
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

  const canProceed = preview.columns.some(col => col.mappedFieldId);

  const handleCreateNewField = (originalName: string, type: Field['type']) => {
    onCreateField(originalName, type);
    // Auto-map to the new field that will be created
    // We'll need to get the field ID from the parent component
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Column Mapping</h3>
        <p className="text-sm text-muted-foreground">
          Columns have been automatically mapped based on names and types. Review and adjust as needed.
        </p>
        
        {/* Auto-mapping summary */}
        <div className="mt-3 flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1 text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span>{preview.columns.filter(col => col.isAutoMapped && col.matchConfidence && col.matchConfidence > 0.7).length} auto-mapped</span>
          </div>
          <div className="flex items-center gap-1 text-amber-600">
            <AlertCircle className="w-4 h-4" />
            <span>{preview.columns.filter(col => col.isAutoMapped && col.matchConfidence && col.matchConfidence <= 0.7).length} low confidence</span>
          </div>
          <div className="flex items-center gap-1 text-gray-500">
            <span>{preview.columns.filter(col => !col.isAutoMapped).length} unmapped</span>
          </div>
        </div>
      </div>

      {/* Mapping Interface */}
      <Card>
        <CardHeader>
          <CardTitle>Column Mapping</CardTitle>
          <CardDescription>
            Choose how to map each column from your import file
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {preview.columns.map((column, index) => (
            <div key={index} className="border rounded-lg p-4 space-y-3">
              {/* Source Column Info */}
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{column.originalName}</h4>
                    <Badge className={getTypeColor(column.suggestedType)}>
                      {column.suggestedType}
                    </Badge>
                    {column.isAutoMapped && (
                      <div className="flex items-center gap-1">
                        {column.matchConfidence && column.matchConfidence > 0.7 ? (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Auto-mapped
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Low confidence
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Sample: {column.sampleValues.slice(0, 3).join(', ')}
                    {column.sampleValues.length > 3 && '...'}
                  </p>
                </div>
                
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
              </div>

              {/* Mapping Options */}
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Map to existing field:</label>
                  <Select 
                    value={column.mappedFieldId || '__skip__'} 
                    onValueChange={(value) => onUpdateMapping(column.originalName, value === '__skip__' ? undefined : value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select an existing field..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__skip__">Don't import this column</SelectItem>
                      {existingFields
                        .filter(field => {
                          // Prioritize exact name/label matches
                          const isNameMatch = field.label.toLowerCase() === column.originalName.toLowerCase() ||
                                            field.name.toLowerCase() === column.originalName.toLowerCase().replace(/[^a-z0-9]/g, '_');
                          // Also include type matches
                          const isTypeMatch = field.type === column.suggestedType || field.type === 'text';
                          return isNameMatch || isTypeMatch;
                        })
                        .sort((a, b) => {
                          // Sort exact matches first
                          const aIsExactMatch = a.label.toLowerCase() === column.originalName.toLowerCase() ||
                                              a.name.toLowerCase() === column.originalName.toLowerCase().replace(/[^a-z0-9]/g, '_');
                          const bIsExactMatch = b.label.toLowerCase() === column.originalName.toLowerCase() ||
                                              b.name.toLowerCase() === column.originalName.toLowerCase().replace(/[^a-z0-9]/g, '_');
                          if (aIsExactMatch && !bIsExactMatch) return -1;
                          if (!aIsExactMatch && bIsExactMatch) return 1;
                          return 0;
                        })
                        .map(field => {
                          const isExactMatch = field.label.toLowerCase() === column.originalName.toLowerCase() ||
                                             field.name.toLowerCase() === column.originalName.toLowerCase().replace(/[^a-z0-9]/g, '_');
                          return (
                            <SelectItem key={field.id} value={field.id}>
                              <div className="flex items-center gap-2">
                                <span>{field.label}</span>
                                {isExactMatch && <Badge variant="default" className="text-xs">Exact match</Badge>}
                                <Badge variant="outline" className="text-xs">
                                  {field.type}
                                </Badge>
                              </div>
                            </SelectItem>
                          );
                        })}
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-center text-sm text-muted-foreground">or</div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => handleCreateNewField(column.originalName, column.suggestedType)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create new "{column.originalName}" field ({column.suggestedType})
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Mapping Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Import Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Total columns in file:</span>
              <span className="font-medium">{preview.columns.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Columns to import:</span>
              <span className="font-medium">
                {preview.columns.filter(col => col.mappedFieldId).length}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Rows to import:</span>
              <span className="font-medium">{preview.totalRows.toLocaleString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button 
          onClick={onNext} 
          disabled={!canProceed}
        >
          Import Data
        </Button>
      </div>
    </div>
  );
}
