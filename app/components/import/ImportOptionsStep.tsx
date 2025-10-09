import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Switch } from '../ui/switch'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Separator } from '../ui/separator'
import { Badge } from '../ui/badge'
import { 
  Settings, 
  Database, 
  Shield, 
  Zap, 
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react'

interface ImportOptionsStepProps {
  options: {
    createMissingFields: boolean
    updateExistingFields: boolean
    skipInvalidRows: boolean
    validateDataTypes: boolean
    autoTrimWhitespace: boolean
    handleDuplicates: 'skip' | 'update' | 'error'
    preserveOriginalFormatting: boolean
    autoDetectTypes: boolean
  }
  onOptionsChange: (options: Partial<ImportOptionsStepProps['options']>) => void
  showAdvanced: boolean
  onToggleAdvanced: () => void
  onNext: () => void
  onBack: () => void
}

export function ImportOptionsStep({
  options,
  onOptionsChange,
  showAdvanced,
  onToggleAdvanced,
  onNext,
  onBack
}: ImportOptionsStepProps) {
  
  const handleOptionChange = (key: keyof ImportOptionsStepProps['options'], value: any) => {
    onOptionsChange({ [key]: value })
  }
  
  return (
    <div className="space-y-6">
      {/* Basic Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Data Handling
          </CardTitle>
          <CardDescription>
            Configure how your data should be processed during import
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="create-missing-fields">Create Missing Fields</Label>
              <p className="text-sm text-muted-foreground">
                Automatically create new fields for unmapped columns
              </p>
            </div>
            <Switch
              id="create-missing-fields"
              checked={options.createMissingFields}
              onCheckedChange={(checked) => handleOptionChange('createMissingFields', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="update-existing-fields">Update Existing Fields</Label>
              <p className="text-sm text-muted-foreground">
                Allow changes to existing field types and properties
              </p>
            </div>
            <Switch
              id="update-existing-fields"
              checked={options.updateExistingFields}
              onCheckedChange={(checked) => handleOptionChange('updateExistingFields', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="skip-invalid-rows">Skip Invalid Rows</Label>
              <p className="text-sm text-muted-foreground">
                Continue importing even if some rows have validation errors
              </p>
            </div>
            <Switch
              id="skip-invalid-rows"
              checked={options.skipInvalidRows}
              onCheckedChange={(checked) => handleOptionChange('skipInvalidRows', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="validate-data-types">Validate Data Types</Label>
              <p className="text-sm text-muted-foreground">
                Ensure data matches the expected field types
              </p>
            </div>
            <Switch
              id="validate-data-types"
              checked={options.validateDataTypes}
              onCheckedChange={(checked) => handleOptionChange('validateDataTypes', checked)}
            />
          </div>
        </CardContent>
      </Card>
      
      {/* Data Quality Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Data Quality
          </CardTitle>
          <CardDescription>
            Configure data cleaning and validation rules
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="auto-trim-whitespace">Auto-trim Whitespace</Label>
              <p className="text-sm text-muted-foreground">
                Remove leading and trailing spaces from text fields
              </p>
            </div>
            <Switch
              id="auto-trim-whitespace"
              checked={options.autoTrimWhitespace}
              onCheckedChange={(checked) => handleOptionChange('autoTrimWhitespace', checked)}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="handle-duplicates">Handle Duplicates</Label>
            <Select
              value={options.handleDuplicates}
              onValueChange={(value) => handleOptionChange('handleDuplicates', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="skip">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Skip duplicates
                  </div>
                </SelectItem>
                <SelectItem value="update">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-blue-600" />
                    Update existing
                  </div>
                </SelectItem>
                <SelectItem value="error">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    Report as error
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              How to handle rows that already exist in the table
            </p>
          </div>
        </CardContent>
      </Card>
      
      {/* Advanced Options */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Advanced Options
              </CardTitle>
              <CardDescription>
                Fine-tune import behavior for specific use cases
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleAdvanced}
            >
              {showAdvanced ? 'Hide' : 'Show'} Advanced
            </Button>
          </div>
        </CardHeader>
        
        {showAdvanced && (
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="preserve-formatting">Preserve Original Formatting</Label>
                <p className="text-sm text-muted-foreground">
                  Keep original formatting from the source file
                </p>
              </div>
              <Switch
                id="preserve-formatting"
                checked={options.preserveOriginalFormatting}
                onCheckedChange={(checked) => handleOptionChange('preserveOriginalFormatting', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="auto-detect-types">Auto-detect Types</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically detect and suggest field types
                </p>
              </div>
              <Switch
                id="auto-detect-types"
                checked={options.autoDetectTypes}
                onCheckedChange={(checked) => handleOptionChange('autoDetectTypes', checked)}
              />
            </div>
          </CardContent>
        )}
      </Card>
      
      {/* Import Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Import Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Field Creation</span>
              <Badge variant={options.createMissingFields ? "default" : "secondary"}>
                {options.createMissingFields ? "Enabled" : "Disabled"}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm">Data Validation</span>
              <Badge variant={options.validateDataTypes ? "default" : "secondary"}>
                {options.validateDataTypes ? "Enabled" : "Disabled"}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm">Error Handling</span>
              <Badge variant={options.skipInvalidRows ? "default" : "destructive"}>
                {options.skipInvalidRows ? "Skip Invalid" : "Fail on Error"}
              </Badge>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm">Duplicate Handling</span>
              <Badge variant="outline">
                {options.handleDuplicates === 'skip' ? 'Skip' : 
                 options.handleDuplicates === 'update' ? 'Update' : 'Error'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Back to Mapping
        </Button>
        <Button onClick={onNext}>
          Start Import
        </Button>
      </div>
    </div>
  )
}

export default ImportOptionsStep
