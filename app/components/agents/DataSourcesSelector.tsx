import { useState } from 'react';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Button } from '../ui/button';
import { Database, Settings, AlertTriangle } from 'lucide-react';
import { useDataSources, type DataSource } from '../../hooks/api/useDataSources';
import { QueryConfigConnectionDialog } from './QueryConfigConnectionDialog';

interface DataSourcesSelectorProps {
  selectedDataSources: string[];
  onDataSourceToggle: (dataSourceId: string) => void;
  onDataSourceConnectionsChanged?: (dataSourceId: string, connectedConfigs: string[]) => void;
  dataSourceConnections?: Record<string, string[]>; // Add this prop
  agentData?: any; // Add agent data to access query configs
}

export function DataSourcesSelector({ 
  selectedDataSources, 
  onDataSourceToggle, 
  onDataSourceConnectionsChanged,
  dataSourceConnections = {}, // Default to empty object
  agentData // Add agent data parameter
}: DataSourcesSelectorProps) {
  const { data: dataSourcesData, isLoading: dataSourcesLoading } = useDataSources();
  const [connectionDialogOpen, setConnectionDialogOpen] = useState(false);
  const [selectedDataSourceForConfig, setSelectedDataSourceForConfig] = useState<DataSource | null>(null);

  const handleConfigureConnections = (dataSource: DataSource, event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent checkbox toggle
    setSelectedDataSourceForConfig(dataSource);
    setConnectionDialogOpen(true);
  };

  const handleConnectionsChanged = (connectedConfigs: string[]) => {
    if (selectedDataSourceForConfig) {
      onDataSourceConnectionsChanged?.(selectedDataSourceForConfig.data_source_id, connectedConfigs);
    }
  };

  // Helper function to get query config names for a data source
  const getQueryConfigNames = (dataSourceId: string) => {
    if (!agentData?.version?.data_sources) return [];
    
    const agentDataSource = agentData.version.data_sources.find((ds: any) => ds.id === dataSourceId);
    if (!agentDataSource?.query_configs) return [];
    
    return agentDataSource.query_configs.map((config: any) => config.query_id);
  };

  // Helper function to check if a table data source has query configs
  const hasQueryConfigs = (dataSource: DataSource) => {
    if (dataSource.data_source_type !== 'table') return true; // Non-table data sources don't need query configs
    const connectedConfigs = dataSourceConnections[dataSource.data_source_id] || [];
    return connectedConfigs.length > 0;
  };

  // Helper function to check if a data source is selected and is a table without query configs
  const needsQueryConfigWarning = (dataSource: DataSource) => {
    return selectedDataSources.includes(dataSource.data_source_id) && 
           dataSource.data_source_type === 'table' && 
           !hasQueryConfigs(dataSource);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center space-x-2">
          <Database className="h-5 w-5 text-primary" />
          <CardTitle>Data Sources</CardTitle>
        </div>
        <CardDescription>
          Connect your agent to relevant data sources
        </CardDescription>
      </CardHeader>
      <CardContent>
        {dataSourcesLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="ml-2 text-muted-foreground">Loading data sources...</span>
          </div>
        ) : (
          <div className="space-y-3">
            {dataSourcesData?.map((dataSource) => (
              <div
                key={dataSource.data_source_id}
                className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <Checkbox
                  checked={selectedDataSources.includes(dataSource.data_source_id)}
                  onCheckedChange={() => onDataSourceToggle(dataSource.data_source_id)}
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center space-x-2 flex-wrap">
                    <h4 className="font-medium">{dataSource.name}</h4>
                    <Badge variant="outline" className="text-xs">
                      {dataSource.data_source_type}
                    </Badge>
                    {needsQueryConfigWarning(dataSource) && (
                      <Badge variant="destructive" className="text-xs flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        No Tools
                      </Badge>
                    )}
                    {/* Show query config badges */}
                    {getQueryConfigNames(dataSource.data_source_id).map((configName) => (
                      <Badge key={configName} variant="secondary" className="text-xs">
                        {configName}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {dataSource.description}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => handleConfigureConnections(dataSource, e)}
                  className="ml-2 flex-shrink-0"
                >
                  <Settings className="h-4 w-4 mr-1" />
                  Configure
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
      
      {/* Query Config Connection Dialog */}
      {selectedDataSourceForConfig && (
        <QueryConfigConnectionDialog
          tableId={selectedDataSourceForConfig.data_source_id}
          tableName={selectedDataSourceForConfig.name}
          open={connectionDialogOpen}
          onOpenChange={setConnectionDialogOpen}
          connectedConfigIds={dataSourceConnections[selectedDataSourceForConfig.data_source_id] || []}
          onConnectionsChanged={handleConnectionsChanged}
        />
      )}
    </Card>
  );
}









