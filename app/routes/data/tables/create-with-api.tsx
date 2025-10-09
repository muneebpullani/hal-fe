import { useNavigate } from 'react-router-dom';
import { Input } from '../../../components/ui/input';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { ImportWizard } from '../../../components/import/ImportWizard';
import { ImportToCreateTableWizard } from '../../../components/import/ImportToCreateTableWizard';
import { EditableDataTable } from '../../../components/tables/EditableDataTable';
import { useAutoTableCreation } from '../../../hooks/api/useAutoTableCreation';
import { useState } from 'react';
import { 
  ArrowLeft, 
  Upload,
  Plus,
  Database,
  CheckCircle,
  Loader2,
  AlertCircle
} from 'lucide-react';

export default function CreateTable() {
  const navigate = useNavigate();
  const [showImportWizard, setShowImportWizard] = useState(false);
  const [showImportToCreateWizard, setShowImportToCreateWizard] = useState(false);
  
  // Debug: Log that we're on the create page (removed to prevent performance issues)
  // console.log('🏗️ CreateTable component rendered');
  
  // Auto-creation hook with real-time updates
  const {
    // State
    tableName,
    setTableName,
    isEditingTitle,
    setIsEditingTitle,
    fields,
    rows,
    syncStatus,
    getSyncStatusMessage,
    getSyncStatusColor,
    tableId,
    isTableCreated,
    hasUnsavedChanges,
    
    // Field management (with auto-creation and real-time sync)
    addField,
    removeField,
    updateFieldProperty,
    
    // Row management
    addRow,
    removeRow,
    updateCellValue,
    
    // Utilities
    generateFieldName,
    getDefaultValue,
    
    // Manual controls
    createTable,
    resetCreationAttempt,
    isLoading
  } = useAutoTableCreation();

  const getStatusIcon = () => {
    switch (syncStatus) {
      case 'synced':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'syncing':
      case 'creating':
        return <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Database className="h-4 w-4 text-gray-400" />;
    }
  };

  return (
    <div className="w-full max-w-none overflow-hidden">
      {/* Header with Auto-Creation Status */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          
          {isEditingTitle ? (
            <Input
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              onBlur={() => setIsEditingTitle(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setIsEditingTitle(false);
                }
              }}
              className="text-2xl font-bold border-none shadow-none bg-transparent px-0 focus-visible:ring-0"
              autoFocus
            />
          ) : (
            <h1 
              className="text-2xl font-bold cursor-text"
              onClick={() => setIsEditingTitle(true)}
            >
              {tableName}
            </h1>
          )}
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (isTableCreated && tableId) {
                  setShowImportWizard(true);
                } else {
                  setShowImportToCreateWizard(true);
                }
              }}
              title={!isTableCreated || !tableId ? "Import data to create a new table" : "Import data into your existing table"}
            >
              <Upload className="h-4 w-4 mr-2" />
              Import Data
            </Button>
            
            {/* Manual create button (only shown if auto-creation hasn't happened) */}
            {!isTableCreated && fields.length > 0 && (
              <Button
                onClick={createTable}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Database className="h-4 w-4 mr-2" />
                {isLoading ? 'Creating...' : 'Create Table Now'}
              </Button>
            )}
            
            {/* Retry button when there's an error */}
            {syncStatus === 'error' && !isTableCreated && (
              <Button
                onClick={() => {
                  resetCreationAttempt();
                  createTable();
                }}
                variant="outline"
                className="border-red-300 text-red-700 hover:bg-red-50"
              >
                <AlertCircle className="h-4 w-4 mr-2" />
                Retry Creation
              </Button>
            )}
          </div>
        </div>
        
        {/* Auto-Creation Status Indicators */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm">
            {getStatusIcon()}
            <span className={getSyncStatusColor()}>
              {getSyncStatusMessage()}
            </span>
            {hasUnsavedChanges && (
              <span className="text-orange-600">
                • Unsaved changes
              </span>
            )}
          </div>
          
          {isTableCreated && (
            <div className="text-sm text-gray-500">
              Table ID: {tableId}
            </div>
          )}
        </div>
      </div>

      {/* Field Management with Auto-Creation */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Add Fields</CardTitle>
          <CardDescription>
            {isTableCreated 
              ? "Changes are saved automatically as you work"
              : "Add your first field to automatically create the table"
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {[
              { type: 'text', label: 'Text', icon: '📝' },
              { type: 'email', label: 'Email', icon: '📧' },
              { type: 'number', label: 'Number', icon: '🔢' },
              { type: 'date', label: 'Date', icon: '📅' },
              { type: 'boolean', label: 'Boolean', icon: '☑️' },
              { type: 'select', label: 'Select', icon: '📋' },
              { type: 'url', label: 'URL', icon: '🔗' }
            ].map((fieldType) => (
              <Button
                key={fieldType.type}
                variant="outline"
                size="sm"
                onClick={() => addField(fieldType.type as any)}
                className="flex items-center space-x-2 hover:bg-blue-50 hover:border-blue-300 transition-colors"
              >
                <span>{fieldType.icon}</span>
                <span>{fieldType.label}</span>
                <Plus className="h-3 w-3" />
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Data Table with Auto-Creation */}
      {fields.length > 0 && (
        <EditableDataTable
          fields={fields}
          data={rows}
          onAddRow={addRow}
          onRemoveRow={removeRow}
          onUpdateCell={updateCellValue}
          onRemoveField={removeField}
          onUpdateField={updateFieldProperty}
          onAddField={addField}
          onRemoveRows={() => {}} // TODO: Implement bulk delete
          onInsertFieldLeft={() => {}} // TODO: Implement field insertion
          onInsertFieldRight={() => {}} // TODO: Implement field insertion
          onResizeColumn={(fieldId, width) => updateFieldProperty(fieldId, 'width', width)}
        />
      )}

      {/* Empty State with Auto-Creation Info */}
      {fields.length === 0 && (
        <Card className="border-dashed border-2 border-gray-300">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-center">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Start building your table
              </h3>
              <p className="text-gray-600 mb-6">
                Add fields above to define your table structure. The table will be created automatically when you add your first field.
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {[
                  { type: 'text', label: 'Text', icon: '📝' },
                  { type: 'email', label: 'Email', icon: '📧' },
                  { type: 'number', label: 'Number', icon: '🔢' }
                ].map((fieldType) => (
                  <Button
                    key={fieldType.type}
                    variant="outline"
                    size="sm"
                    onClick={() => addField(fieldType.type as any)}
                    className="flex items-center space-x-2"
                  >
                    <span>{fieldType.icon}</span>
                    <span>{fieldType.label}</span>
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Auto-Creation Features Info */}
      <Card className="mt-6 bg-blue-50 border-blue-200">
        <CardContent className="py-4">
          <div className="flex items-center space-x-2 text-blue-800">
            <Database className="h-4 w-4" />
            <span className="text-sm font-medium">Auto-Creation Features</span>
          </div>
          <div className="text-sm text-blue-700 mt-1">
            • Table created automatically when you add your first field
            • Table name changes sync in real-time
            • Schema changes save automatically every 500ms
            • No manual save buttons needed
            • Version conflict resolution
          </div>
        </CardContent>
      </Card>

      {/* Import Wizard for existing tables */}
      {isTableCreated && tableId && (
        <ImportWizard
          open={showImportWizard}
          onOpenChange={setShowImportWizard}
          tableId={tableId}
          existingFields={fields.map(field => ({
            id: field.id,
            name: field.name,
            type: field.type,
            label: field.label
          }))}
          onCreateField={(originalName, type) => {
            addField(type as any);
            // Return a generated field name since addField doesn't return the field
            return generateFieldName(type as any);
          }}
          onImportComplete={() => {
            // Refresh the table data after import
            // The auto-creation hook should handle this automatically
          }}
        />
      )}

      {/* Import to Create Table Wizard */}
      <ImportToCreateTableWizard
        open={showImportToCreateWizard}
        onOpenChange={setShowImportToCreateWizard}
        onTableCreated={(newTableId, importedData) => {
          // Navigate to the newly created table
          navigate(`/data/tables/edit/${newTableId}`);
        }}
      />
    </div>
  );
}