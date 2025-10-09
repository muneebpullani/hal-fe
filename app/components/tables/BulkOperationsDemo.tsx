import React, { useState } from 'react'
import { Button } from '../ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Separator } from '../ui/separator'
import { EnhancedEditableDataTable } from './EnhancedEditableDataTable'
import { useEnhancedBulkOperations } from '../../hooks/api/useBulkOperations'
import { BulkOperationProgressCard } from './BulkOperationProgress'
import { 
  Database, 
  Users, 
  FileText, 
  BarChart3, 
  Zap,
  CheckCircle,
  AlertTriangle,
  Clock
} from 'lucide-react'

// Demo data generator
function generateDemoData(count: number) {
  const names = ['John', 'Jane', 'Bob', 'Alice', 'Charlie', 'Diana', 'Eve', 'Frank']
  const departments = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance']
  const statuses = ['Active', 'Inactive', 'Pending', 'Suspended']
  
  return Array(count).fill(null).map((_, index) => ({
    id: `demo_${index + 1}`,
    name: names[index % names.length] + ` ${index + 1}`,
    email: `user${index + 1}@company.com`,
    department: departments[index % departments.length],
    status: statuses[index % statuses.length],
    salary: Math.floor(Math.random() * 100000) + 50000,
    start_date: new Date(2020 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
    is_active: Math.random() > 0.2
  }))
}

// Demo fields configuration
const demoFields = [
  { id: 'name', name: 'name', type: 'text' as const, label: 'Name', required: true, showIcon: true, sortable: true, filterable: true, width: 150 },
  { id: 'email', name: 'email', type: 'email' as const, label: 'Email', required: true, showIcon: true, sortable: true, filterable: true, width: 200 },
  { id: 'department', name: 'department', type: 'select' as const, label: 'Department', required: false, showIcon: true, sortable: true, filterable: true, width: 150, options: [
    { value: 'engineering', label: 'Engineering' },
    { value: 'marketing', label: 'Marketing' },
    { value: 'sales', label: 'Sales' },
    { value: 'hr', label: 'HR' },
    { value: 'finance', label: 'Finance' }
  ]},
  { id: 'status', name: 'status', type: 'select' as const, label: 'Status', required: false, showIcon: true, sortable: true, filterable: true, width: 120, options: [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'pending', label: 'Pending' },
    { value: 'suspended', label: 'Suspended' }
  ]},
  { id: 'salary', name: 'salary', type: 'number' as const, label: 'Salary', required: false, showIcon: true, sortable: true, filterable: true, width: 120 },
  { id: 'start_date', name: 'start_date', type: 'date' as const, label: 'Start Date', required: false, showIcon: true, sortable: true, filterable: true, width: 120 },
  { id: 'is_active', name: 'is_active', type: 'boolean' as const, label: 'Active', required: false, showIcon: true, sortable: true, filterable: true, width: 80 }
]

interface BulkOperationsDemoProps {
  tableId?: string
}

export function BulkOperationsDemo({ tableId = 'demo-table' }: BulkOperationsDemoProps) {
  const [demoData, setDemoData] = useState(generateDemoData(50))
  const [showDemo, setShowDemo] = useState(false)
  
  const {
    bulkCreate,
    bulkUpdate,
    bulkDelete,
    progress,
    isRunning,
    cancelOperation,
    clearProgress
  } = useEnhancedBulkOperations(tableId)
  
  const handleGenerateData = () => {
    const newData = generateDemoData(1000) // Generate 1000 rows
    setDemoData(newData)
    setShowDemo(true)
  }
  
  const handleBulkCreateDemo = async () => {
    const newRows = generateDemoData(100).map(row => ({
      data: {
        name: row.name,
        email: row.email,
        department: row.department,
        status: row.status,
        salary: row.salary,
        start_date: row.start_date,
        is_active: row.is_active
      }
    }))
    
    try {
      await bulkCreate(newRows, {
        chunkSize: 50,
        onProgress: (progress) => {
          console.log('Bulk create progress:', progress)
        },
        onComplete: (result) => {
          console.log('Bulk create completed:', result)
        }
      })
    } catch (error) {
      console.error('Bulk create failed:', error)
    }
  }
  
  const handleBulkUpdateDemo = async () => {
    // Update all employees to have a 10% salary increase
    const updates = Array(100).fill(null).map((_, index) => ({
      rowId: `demo_${index + 1}`,
      data: {
        salary: Math.floor(Math.random() * 100000) + 60000 // Random new salary
      }
    }))
    
    try {
      await bulkUpdate(updates, {
        chunkSize: 25,
        onProgress: (progress) => {
          console.log('Bulk update progress:', progress)
        }
      })
    } catch (error) {
      console.error('Bulk update failed:', error)
    }
  }
  
  const handleBulkDeleteDemo = async () => {
    const rowIds = Array(50).fill(null).map((_, index) => `demo_${index + 1}`)
    
    try {
      await bulkDelete(rowIds, {
        chunkSize: 10,
        onProgress: (progress) => {
          console.log('Bulk delete progress:', progress)
        }
      })
    } catch (error) {
      console.error('Bulk delete failed:', error)
    }
  }
  
  return (
    <div className="space-y-6">
      {/* Demo Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Bulk Operations Demo
          </CardTitle>
          <CardDescription>
            Test the enhanced bulk operations with realistic data scenarios
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button onClick={handleGenerateData} variant="outline">
              <Database className="h-4 w-4 mr-2" />
              Generate Data
            </Button>
            <Button onClick={handleBulkCreateDemo} disabled={isRunning}>
              <Users className="h-4 w-4 mr-2" />
              Bulk Create (100)
            </Button>
            <Button onClick={handleBulkUpdateDemo} disabled={isRunning} variant="outline">
              <BarChart3 className="h-4 w-4 mr-2" />
              Bulk Update (100)
            </Button>
            <Button onClick={handleBulkDeleteDemo} disabled={isRunning} variant="destructive">
              <FileText className="h-4 w-4 mr-2" />
              Bulk Delete (50)
            </Button>
          </div>
          
          {isRunning && (
            <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <Clock className="h-4 w-4 text-blue-600" />
              <span className="text-sm text-blue-800">Bulk operation in progress...</span>
              <Button
                variant="outline"
                size="sm"
                onClick={cancelOperation}
                className="ml-auto text-blue-600 hover:text-blue-600"
              >
                Cancel
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Progress Display */}
      {progress && (
        <BulkOperationProgressCard
          progress={progress}
          onCancel={cancelOperation}
          onDismiss={clearProgress}
        />
      )}
      
      {/* Demo Table */}
      {showDemo && (
        <Card>
          <CardHeader>
            <CardTitle>Enhanced Data Table with Bulk Operations</CardTitle>
            <CardDescription>
              Select multiple rows to see bulk operations in action
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EnhancedEditableDataTable
              tableId={tableId}
              fields={demoFields}
              localData={demoData}
              enableCursorPagination={true}
              cursorThreshold={100}
              pageSize={25}
            />
          </CardContent>
        </Card>
      )}
      
      {/* Feature Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Chunked Processing
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Large operations are automatically split into manageable chunks for better performance and reliability.
            </p>
            <Badge variant="outline" className="mt-2">50-1000 rows per chunk</Badge>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Error Handling
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Comprehensive error reporting with per-row error details and retry mechanisms.
            </p>
            <Badge variant="outline" className="mt-2">Retry up to 3 times</Badge>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              Real-time Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Live progress tracking with success rates, error counts, and estimated completion time.
            </p>
            <Badge variant="outline" className="mt-2">Live updates</Badge>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Export the demo component
export default BulkOperationsDemo
