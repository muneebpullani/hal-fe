"use client"

import React, { useState } from 'react';
import { 
  Plus, 
  Play, 
  Edit, 
  Trash2, 
  Wrench, 
  Settings,
  Search,
  BarChart3,
  TestTube
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Checkbox } from '../ui/checkbox';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../ui/empty';
import { useQueryTools, useQueryToolOperations } from '../../hooks/api/useQueryTools';
import type { QueryTool } from '../../lib/api/query-tool-types';
import { toast } from 'sonner';

interface QueryAgentToolsProps {
  tableId: string;
  schema: any;
}

export function QueryAgentTools({ tableId, schema }: QueryAgentToolsProps) {
  // Use API hooks instead of local state
  const { data: tools = [], isLoading: toolsLoading, error: toolsError } = useQueryTools(tableId);
  const toolOps = useQueryToolOperations(tableId);

  const [toolName, setToolName] = useState('');
  const [description, setDescription] = useState('');
  const [queryType, setQueryType] = useState<'search' | 'filter' | 'aggregation' | 'export' | 'analytics'>('search');
  const [queryableProperties, setQueryableProperties] = useState<string[]>([]);
  const [returnableProperties, setReturnableProperties] = useState<string[] | null>(null);
  const [editingToolId, setEditingToolId] = useState<string | null>(null);
  
  // Testing panel state
  const [expandedToolId, setExpandedToolId] = useState<string | null>(null);
  const [testSearchTerm, setTestSearchTerm] = useState('');
  const [testLimit, setTestLimit] = useState(10);
  const [testSkip, setTestSkip] = useState(0);
  const [testResults, setTestResults] = useState<any>(null);
  const [isExecutingTest, setIsExecutingTest] = useState(false);

  const getQueryTypeIcon = (type: string) => {
    switch (type) {
      case 'search': return <Search className="h-4 w-4" />;
      case 'filter': return <Settings className="h-4 w-4" />;
      case 'aggregation': return <BarChart3 className="h-4 w-4" />;
      case 'export': return <Settings className="h-4 w-4" />;
      case 'analytics': return <BarChart3 className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  // Get available properties from schema
  const getAvailableProperties = () => {
    if (!schema?.properties) return [];
    return Object.keys(schema.properties).filter(prop => 
      !schema.properties[prop].is_removed
    );
  };

  const availableProperties = getAvailableProperties();

  const createTool = () => {
    console.log('🔍 DEBUG: createTool function called');
    console.log('🔍 DEBUG: toolName:', toolName);
    console.log('🔍 DEBUG: queryableProperties:', queryableProperties);
    console.log('🔍 DEBUG: tableId:', tableId);
    console.log('🔍 DEBUG: schema:', schema);
    
    if (!toolName.trim()) {
      console.log('❌ DEBUG: Tool name validation failed');
      toast.error('Please enter a tool name');
      return;
    }
    
    if (queryableProperties.length === 0) {
      console.log('❌ DEBUG: Queryable properties validation failed');
      toast.error('Please select at least one queryable property');
      return;
    }
    
    const toolData = {
      name: toolName,
      description: description || `${toolName} for ${schema.table_name}`,
      table_id: tableId,
      query_type: queryType,
      queryable_properties: queryableProperties,
      returnable_properties: returnableProperties || undefined, // Omit if null
      query_logic: {
        type: queryType,
        search_fields: queryType === 'search' ? queryableProperties : undefined,
        search_term: queryType === 'search' ? "{{search_term}}" : undefined,
        conditions: queryType === 'filter' ? [] : undefined,
        aggregation_pipeline: queryType === 'aggregation' ? [] : undefined,
        limit: 50,
        skip: 0
      },
      permissions: {
        roles: ["admin", "agent"],
        tenants: ["*"],
        public: false
      },
      tags: ["leads", "search"],
    };
    
    console.log('🚀 DEBUG: About to call toolOps.createTool with data:', toolData);
    console.log('🔍 DEBUG: toolOps object:', toolOps);
    
    toolOps.createTool(toolData);
    resetForm(); // Reset form after successful creation
  };

  const resetForm = () => {
    setToolName('');
    setDescription('');
    setQueryType('search');
    setQueryableProperties([]);
    setReturnableProperties(null);
    setEditingToolId(null);
  };

  const updateTool = () => {
    if (!toolName.trim()) {
      toast.error('Please enter a tool name');
      return;
    }
    
    if (queryableProperties.length === 0) {
      toast.error('Please select at least one queryable property');
      return;
    }
    
    if (!editingToolId) {
      toast.error('No tool selected for editing');
      return;
    }
    
    const toolData = {
      name: toolName,
      description: description || `${toolName} for ${schema.table_name}`,
      query_type: queryType,
      queryable_properties: queryableProperties,
      returnable_properties: returnableProperties,
      query_logic: {
        query_type: queryType,
        search_properties: queryType === 'search' ? queryableProperties : undefined,
        conditions: queryType === 'filter' ? [] : undefined,
        pipeline: queryType === 'aggregation' ? [] : undefined
      },
      permissions: ['read'],
      tags: [],
      is_public: false,
    };
    
    toolOps.updateTool(editingToolId, toolData);
    resetForm(); // Reset form after successful update
  };

  const testTool = (tool: QueryTool) => {
    if (expandedToolId === tool.query_id) {
      setExpandedToolId(null); // Close if already open
      setTestResults(null); // Clear results when closing
    } else {
      setExpandedToolId(tool.query_id); // Open this tool's test panel
      setTestSearchTerm('');
      setTestLimit(10);
      setTestSkip(0);
      setTestResults(null); // Clear previous results
    }
  };

  const executeTest = async (tool: QueryTool) => {
    if (!testSearchTerm.trim()) {
      toast.error('Please enter a search term');
      return;
    }
    
    setIsExecutingTest(true);
    setTestResults(null);
    
    try {
      const testParams = {
        parameters: {
          search_term: testSearchTerm
        },
        limit: testLimit,
        skip: testSkip
      };
      
      const response = await toolOps.executeToolMutation.mutateAsync({ toolId: tool.query_id, data: testParams });
      setTestResults(response);
    } catch (error: any) {
      setTestResults({ error: error.message || 'Failed to execute query' });
    } finally {
      setIsExecutingTest(false);
    }
  };

  const editTool = (tool: QueryTool) => {
    // Populate the form with the tool's data for editing
    setToolName(tool.name);
    setDescription(tool.description);
    setQueryType(tool.query_type);
    setQueryableProperties(tool.queryable_properties);
    setReturnableProperties(tool.returnable_properties || null);
    setEditingToolId(tool.query_id);
    
    // Scroll to the form section
    const formElement = document.getElementById('create-tool-form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
    
    toast.info(`Editing "${tool.name}" - Update the form below and click "Update Tool"`);
  };


  const deleteTool = (tool: QueryTool) => {
    if (window.confirm(`Are you sure you want to delete the tool "${tool.name}"? This action cannot be undone.`)) {
      toolOps.deleteTool(tool.query_id);
    }
  };

  return (
    <div className="space-y-6">

      {/* Query Tools List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            {editingToolId ? 'Edit Query Tool' : 'Create New Query Tool'}
          </CardTitle>
          <CardDescription>
            Define a new query tool that AI agents can use to access this table's data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="tool-name">Tool Name</Label>
              <Input 
                id="tool-name" 
                placeholder="User Search Tool"
                value={toolName}
                onChange={(e) => setToolName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="query-type">Query Type</Label>
              <Select value={queryType} onValueChange={(value: 'search' | 'filter' | 'aggregation' | 'export' | 'analytics') => setQueryType(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select query type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="search">
                    <div className="flex items-center gap-2">
                      <Search className="h-4 w-4" />
                      Search
                    </div>
                  </SelectItem>
                  <SelectItem value="filter">
                    <div className="flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Filter
                    </div>
                  </SelectItem>
                  <SelectItem value="aggregation">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      Aggregation
                    </div>
                  </SelectItem>
                  <SelectItem value="export">
                    <div className="flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      Export
                    </div>
                  </SelectItem>
                  <SelectItem value="analytics">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      Analytics
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea 
              id="description"
              placeholder={`Describe what this tool does (optional - will default to "${toolName || 'Tool'} for ${schema.table_name}")`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Property Selection */}
          <div className="space-y-4">
            <div>
              <Label>Queryable Properties</Label>
              <p className="text-sm text-muted-foreground mb-2">
                Select properties that can be used in queries (required)
              </p>
              <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto border rounded-md p-2">
                {availableProperties.map(prop => (
                  <div key={prop} className="flex items-center space-x-2">
                    <Checkbox
                      id={`queryable-${prop}`}
                      checked={queryableProperties.includes(prop)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setQueryableProperties([...queryableProperties, prop]);
                        } else {
                          setQueryableProperties(queryableProperties.filter(p => p !== prop));
                        }
                      }}
                    />
                    <Label htmlFor={`queryable-${prop}`} className="text-sm">
                      {prop}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>Returnable Properties</Label>
              <p className="text-sm text-muted-foreground mb-2">
                Select properties to return in results (leave empty to return all)
              </p>
              <div className="flex items-center space-x-2 mb-2">
                <Checkbox
                  id="return-all"
                  checked={returnableProperties === null}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setReturnableProperties(null);
                    } else {
                      setReturnableProperties([]);
                    }
                  }}
                />
                <Label htmlFor="return-all" className="text-sm">
                  Return all properties (default)
                </Label>
              </div>
              {returnableProperties !== null && (
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto border rounded-md p-2">
                  {availableProperties.map(prop => (
                    <div key={prop} className="flex items-center space-x-2">
                      <Checkbox
                        id={`returnable-${prop}`}
                        checked={returnableProperties.includes(prop)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setReturnableProperties([...returnableProperties, prop]);
                          } else {
                            setReturnableProperties(returnableProperties.filter(p => p !== prop));
                          }
                        }}
                      />
                      <Label htmlFor={`returnable-${prop}`} className="text-sm">
                        {prop}
                      </Label>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button 
              onClick={() => {
                console.log('🔍 DEBUG: Create Tool button clicked');
                console.log('🔍 DEBUG: Button disabled state:', {
                  toolNameEmpty: !toolName.trim(),
                  noQueryableProperties: queryableProperties.length === 0,
                  isCreating: toolOps.isCreating,
                  isUpdating: toolOps.isUpdating
                });
                console.log('🔍 DEBUG: Current form state:', {
                  toolName,
                  queryableProperties,
                  editingToolId
                });
                if (editingToolId) {
                  updateTool();
                } else {
                  createTool();
                }
              }} 
              disabled={!toolName.trim() || queryableProperties.length === 0 || toolOps.isCreating || toolOps.isUpdating}
            >
              <Plus className="h-4 w-4 mr-2" />
              {toolOps.isCreating ? 'Creating...' : toolOps.isUpdating ? 'Updating...' : editingToolId ? 'Update Tool' : 'Create Tool'}
            </Button>
            <Button variant="ghost" onClick={resetForm}>
              {editingToolId ? 'Cancel Edit' : 'Cancel'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Create Tool Form */}
      <Card id="create-tool-form">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="h-4 w-4" />
                Query Tools ({tools.length})
              </CardTitle>
              <CardDescription>
                Manage query tools that AI agents can use to access this table
              </CardDescription>
            </div>
            <Button 
              onClick={() => {
                const formElement = document.getElementById('create-tool-form');
                if (formElement) {
                  formElement.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create New Tool
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {toolsLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Loading query tools...</p>
            </div>
          ) : toolsError ? (
            <div className="text-center py-8 text-destructive">
              <p>Failed to load query tools: {toolsError.message}</p>
            </div>
          ) : tools.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Wrench className="h-6 w-6" />
                </EmptyMedia>
                <EmptyTitle>No query tools created yet</EmptyTitle>
                <EmptyDescription>
                  Create your first query tool above to enable AI agents to interact with this table's data.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
              <div className="space-y-4">
                {tools.map((tool) => (
                  <Card key={tool.query_id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {getQueryTypeIcon(tool.query_type)}
                            <h3 className="font-semibold">{tool.name}</h3>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="capitalize">
                                {tool.query_type}
                              </Badge>
                              <Badge 
                                variant={tool.status === 'active' ? 'default' : tool.status === 'draft' ? 'secondary' : 'destructive'}
                                className="capitalize"
                              >
                                {tool.status}
                              </Badge>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mb-4">
                            {tool.description}
                          </p>
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div className="bg-muted rounded-md p-3">
                              <div className="text-xs font-medium text-muted-foreground mb-1">Queryable Properties</div>
                              <div className="text-sm">{tool.queryable_properties.join(', ')}</div>
                            </div>
                            <div className="bg-muted rounded-md p-3">
                              <div className="text-xs font-medium text-muted-foreground mb-1">Returns</div>
                              <div className="text-sm">
                                {tool.returnable_properties === null 
                                  ? 'All properties' 
                                  : tool.returnable_properties?.join(', ') || 'All properties'
                                }
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-6 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-primary rounded-full"></div>
                              <span>Usage: {tool.usage_count} times</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <span>Last used: {tool.last_used || 'Never'}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <Button 
                            size="sm" 
                            variant={expandedToolId === tool.query_id ? "secondary" : "default"}
                            onClick={() => testTool(tool)} 
                            disabled={toolOps.isExecuting}
                          >
                            <TestTube className="h-4 w-4 mr-1" />
                            {expandedToolId === tool.query_id ? 'Close Test' : 'Test'}
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => editTool(tool)} disabled={toolOps.isUpdating}>
                            <Edit className="h-4 w-4 mr-1" />
                            {toolOps.isUpdating ? 'Editing...' : 'Edit'}
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive" 
                            onClick={() => deleteTool(tool)} 
                            disabled={toolOps.isDeleting}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            {toolOps.isDeleting ? 'Deleting...' : 'Delete'}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                    
                    {/* Inline Testing Panel */}
                    {expandedToolId === tool.query_id && (
                      <Card className="mt-4">
                        <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-4">
                          <TestTube className="h-4 w-4" />
                          <h4 className="font-medium">Test "{tool.name}"</h4>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div>
                            <Label htmlFor={`test-search-${tool.query_id}`}>Search Term</Label>
                            <Input 
                              id={`test-search-${tool.query_id}`}
                              placeholder="Enter search term..."
                              value={testSearchTerm}
                              onChange={(e) => setTestSearchTerm(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground mt-1">
                              Searches: {tool.queryable_properties.join(', ')}
                            </p>
                          </div>
                          
                          <div>
                            <Label htmlFor={`test-limit-${tool.query_id}`}>Limit</Label>
                            <Input 
                              id={`test-limit-${tool.query_id}`}
                              type="number"
                              min="1"
                              max="100"
                              value={testLimit}
                              onChange={(e) => setTestLimit(parseInt(e.target.value) || 10)}
                            />
                          </div>
                          
                          <div>
                            <Label htmlFor={`test-skip-${tool.query_id}`}>Skip</Label>
                            <Input 
                              id={`test-skip-${tool.query_id}`}
                              type="number"
                              min="0"
                              value={testSkip}
                              onChange={(e) => setTestSkip(parseInt(e.target.value) || 0)}
                            />
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button 
                            onClick={() => executeTest(tool)} 
                            disabled={isExecutingTest || !testSearchTerm.trim()}
                          >
                            <Play className="h-4 w-4 mr-2" />
                            {isExecutingTest ? 'Executing...' : 'Execute Test'}
                          </Button>
                          <Button 
                            variant="outline" 
                            onClick={() => setExpandedToolId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                        
                        {/* Results Area */}
                        {(testResults || isExecutingTest) && (
                          <div className="mt-4 border-t pt-4">
                            <div className="flex items-center gap-2 mb-3">
                              <div className="w-2 h-2 bg-primary rounded-full"></div>
                              <h5 className="font-medium">Test Results</h5>
                            </div>
                            
                            {isExecutingTest ? (
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                                <span>Executing query...</span>
                              </div>
                            ) : testResults?.error ? (
                              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                                <div className="flex items-center gap-2 text-destructive">
                                  <div className="w-2 h-2 bg-destructive rounded-full"></div>
                                  <span className="font-medium">Error</span>
                                </div>
                                <p className="text-destructive text-sm mt-1">{testResults.error}</p>
                              </div>
                            ) : testResults ? (
                              <div className="space-y-3">
                                {/* Summary */}
                                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                                  <div className="flex items-center gap-2 text-green-800 mb-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    <span className="font-medium">Success</span>
                                  </div>
                                  <div className="text-sm text-green-700">
                                    Found <span className="font-semibold">{testResults.total}</span> results in <span className="font-semibold">{testResults.execution_time_ms}ms</span>
                                  </div>
                                </div>
                                
                                {/* Results Table */}
                                {testResults.results && testResults.results.length > 0 ? (
                                  <div className="border rounded-lg overflow-hidden">
                                    <div className="bg-muted px-3 py-2 border-b">
                                      <span className="text-sm font-medium">Results ({testResults.results.length})</span>
                                    </div>
                                    <div className="max-h-64 overflow-y-auto">
                                      <div className="divide-y">
                                        {testResults.results.map((result: any, index: number) => (
                                          <div key={index} className="p-3 hover:bg-muted/50">
                                            <div className="grid grid-cols-1 gap-2">
                                              {Object.entries(result).map(([key, value]) => (
                                                <div key={key} className="flex">
                                                  <span className="text-xs font-medium text-muted-foreground w-20 flex-shrink-0">{key}:</span>
                                                  <span className="text-xs truncate">{String(value)}</span>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                    <div className="flex items-center gap-2 text-yellow-800">
                                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                                      <span className="font-medium">No Results</span>
                                    </div>
                                    <p className="text-yellow-700 text-sm mt-1">No data found matching your search criteria</p>
                                  </div>
                                )}
                                
                                {/* Query Info */}
                                <div className="bg-muted border rounded-lg p-3">
                                  <div className="text-xs font-medium text-muted-foreground mb-1">Query Details</div>
                                  <div className="text-xs space-y-1">
                                    <div>Parameters: {JSON.stringify(testResults.parameters_used)}</div>
                                    <div>Page: {testResults.page} of {Math.ceil(testResults.total / testResults.page_size)}</div>
                                    <div>Has more: {testResults.has_more ? 'Yes' : 'No'}</div>
                                  </div>
                                </div>
                              </div>
                            ) : null}
                          </div>
                        )}
                        </CardContent>
                      </Card>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

    </div>
  );
}
