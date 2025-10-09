import { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '../ui/dialog';
import { VisuallyHidden } from '../ui/visually-hidden';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { 
  Database, 
  Search, 
  Settings, 
  BarChart3, 
  Download, 
  TrendingUp,
  Plus,
  Minus,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { 
  useTableQueryConfigs, 
  useBulkUpdateQueryConfigConnections,
  type QueryConfig,
  type TableQueryConfigInfo 
} from '../../hooks/api/useQueryConfigConnections';


interface QueryConfigConnectionDialogProps {
  tableId: string;
  tableName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  connectedConfigIds?: string[]; // Add this prop
  onConnectionsChanged?: (connectedIds: string[]) => void;
}

export function QueryConfigConnectionDialog({
  tableId,
  tableName,
  open,
  onOpenChange,
  connectedConfigIds = [], // Default to empty array
  onConnectionsChanged
}: QueryConfigConnectionDialogProps) {
  const [selectedConfigs, setSelectedConfigs] = useState<string[]>([]);
  const previousOpenRef = useRef(open);
  
  // Use API hooks
  const { data: tableInfo, isLoading, error } = useTableQueryConfigs(tableId, tableName, connectedConfigIds);
  const bulkUpdateMutation = useBulkUpdateQueryConfigConnections(tableId);

  // Initialize selected configs from connected configs
  useEffect(() => {
    setSelectedConfigs([...connectedConfigIds]);
  }, [connectedConfigIds]);

  // Track dialog open state for potential future use
  useEffect(() => {
    previousOpenRef.current = open;
  }, [open]);

  const handleConfigToggle = (configId: string, checked: boolean) => {
    if (checked) {
      setSelectedConfigs(prev => [...prev, configId]);
    } else {
      setSelectedConfigs(prev => prev.filter(id => id !== configId));
    }
  };

  const handleSaveConnections = async () => {
    // Save selections locally and close dialog
    onConnectionsChanged?.(selectedConfigs);
    onOpenChange(false);
  };

  const getQueryTypeIcon = (type: string) => {
    switch (type) {
      case 'search': return <Search className="h-4 w-4" />;
      case 'filter': return <Settings className="h-4 w-4" />;
      case 'aggregation': return <BarChart3 className="h-4 w-4" />;
      case 'export': return <Download className="h-4 w-4" />;
      case 'analytics': return <TrendingUp className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (config: QueryConfig, isConnected: boolean = false) => {
    // Since status field was removed from the system, show appropriate badge based on connection status
    if (isConnected) {
      return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Connected</Badge>;
    } else {
      return <Badge variant="secondary"><Plus className="h-3 w-3 mr-1" />Available</Badge>;
    }
  };

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Loading Query Configurations</DialogTitle>
            <DialogDescription>
              Please wait while we load the query configurations for {tableName}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading query configurations...</span>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (error) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Error Loading Query Configurations</DialogTitle>
            <DialogDescription>
              There was an error loading query configurations for {tableName}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <AlertCircle className="h-12 w-12 text-red-500" />
            <div className="text-center">
              <h3 className="text-lg font-semibold text-red-600 mb-2">
                Failed to Load Query Configurations
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                There was an error loading query configurations for this table. This might be due to a server-side issue.
              </p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm">
                <p className="font-medium text-red-800">Error Details:</p>
                <p className="text-red-700 mt-1">
                  {error?.message || 'Unknown error occurred'}
                </p>
              </div>
              <div className="mt-4 space-y-2">
                <p className="text-sm text-muted-foreground">
                  <strong>Possible solutions:</strong>
                </p>
                <ul className="text-sm text-muted-foreground text-left space-y-1">
                  <li>• Check if query tools exist for this table</li>
                  <li>• Verify the table ID is correct</li>
                  <li>• Contact support if the issue persists</li>
                </ul>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="mt-4"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Add safety check for tableInfo
  if (!tableInfo) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Loading Query Configurations</DialogTitle>
            <DialogDescription>
              Please wait while we load the query configurations for {tableName}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading query configurations...</span>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl p-0">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Configure Query Tools for {tableName}
          </DialogTitle>
          <DialogDescription>
            Select which query configurations should be available to your AI agent for this data source.
            Only active configurations will be used by the agent.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] px-6 pb-4">
          <div className="space-y-4">
            {/* Table Overview */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  {tableInfo.table_name}
                </CardTitle>
                <CardDescription>
                  {tableInfo.description || 'No description available'}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>Total Query Configs: {tableInfo.total_query_configs}</span>
                  <span>•</span>
                  <span>Currently Connected: {tableInfo.connected_query_configs?.length || 0}</span>
                  <span>•</span>
                  <span>Selected: {selectedConfigs.length}</span>
                </div>
              </CardContent>
            </Card>

            {/* Query Configurations */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Available Query Configurations</h3>
                <div className="text-sm text-muted-foreground">
                  {selectedConfigs.length} of {(tableInfo.available_query_configs?.length || 0) + (tableInfo.connected_query_configs?.length || 0)} selected
                </div>
              </div>

              <div className="space-y-3">
                {/* Currently Connected Configs */}
                {(tableInfo.connected_query_configs?.length || 0) > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Currently Connected ({tableInfo.connected_query_configs?.length || 0})
                    </h4>
                    {(tableInfo.connected_query_configs || []).map((config) => (
                      <Card key={config.query_id} className="border-green-200 bg-green-50/50">
                        <CardContent className="p-3">
                          <div className="flex items-start gap-3">
                            <Checkbox
                              id={config.query_id}
                              checked={selectedConfigs.includes(config.query_id)}
                              onCheckedChange={(checked) => handleConfigToggle(config.query_id, checked as boolean)}
                            />
                            <div className="flex-1 space-y-1.5">
                              <div className="flex items-center gap-2">
                                {getQueryTypeIcon(config.query_type)}
                                <Label htmlFor={config.query_id} className="font-medium cursor-pointer">
                                  {config.name}
                                </Label>
                                {getStatusBadge(config, true)}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {config.description}
                              </p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span>Queryable: {config.queryable_properties.join(', ') || 'All'}</span>
                                {config.returnable_properties && (
                                  <span>Returns: {config.returnable_properties.join(', ')}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Available Configs */}
                {(tableInfo.available_query_configs?.length || 0) > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Plus className="h-4 w-4 text-blue-600" />
                      Available to Connect ({tableInfo.available_query_configs?.length || 0})
                    </h4>
                    {(tableInfo.available_query_configs || []).map((config) => (
                      <Card key={config.query_id} className="border-blue-200 bg-blue-50/50">
                        <CardContent className="p-3">
                          <div className="flex items-start gap-3">
                            <Checkbox
                              id={config.query_id}
                              checked={selectedConfigs.includes(config.query_id)}
                              onCheckedChange={(checked) => handleConfigToggle(config.query_id, checked as boolean)}
                            />
                            <div className="flex-1 space-y-1.5">
                              <div className="flex items-center gap-2">
                                {getQueryTypeIcon(config.query_type)}
                                <Label htmlFor={config.query_id} className="font-medium cursor-pointer">
                                  {config.name}
                                </Label>
                                {getStatusBadge(config, false)}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {config.description}
                              </p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span>Queryable: {config.queryable_properties.join(', ') || 'All'}</span>
                                {config.returnable_properties && (
                                  <span>Returns: {config.returnable_properties.join(', ')}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {(tableInfo.available_query_configs?.length || 0) === 0 && (tableInfo.connected_query_configs?.length || 0) === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No query configurations available for this table.</p>
                    <p className="text-sm">Create query tools in the table editor first.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="px-6 pb-6 border-t pt-4">
          <div className="w-full flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              {selectedConfigs.length > 0 ? (
                <span className="text-green-600 font-medium">
                  {selectedConfigs.length} configuration{selectedConfigs.length !== 1 ? 's' : ''} selected - click Save to apply
                </span>
              ) : (
                <span className="text-amber-600 font-medium">
                  No configurations selected - agent won't have access to this data source
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleSaveConnections}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Save
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
