import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Separator } from '../ui/separator';
import { Bot } from 'lucide-react';
import { useToolsExtras, type ToolGroup } from '../../hooks/api/useAgents';

interface AgentPreviewProps {
  name: string;
  description: string;
  selectedTools: string[];
  selectedDataSources: Array<{
    id: string;
    name: string;
    type: string;
    status: string;
    tools_available: number;
  }>;
}

export function AgentPreview({ name, description, selectedTools, selectedDataSources }: AgentPreviewProps) {
  const { data: toolsData } = useToolsExtras();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Preview</CardTitle>
        <CardDescription>How your agent will appear</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-semibold">
                {name || 'Untitled Agent'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {description || 'No description'}
              </p>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div>
              <h4 className="font-medium text-sm">Tools ({selectedTools.length})</h4>
              {selectedTools.length > 0 ? (
                <div className="mt-2 space-y-1">
                  {selectedTools.map(toolId => {
                    const toolGroup = toolsData?.find(group => group.id === toolId);
                    return toolGroup ? (
                      <Badge key={toolId} variant="secondary" className="text-xs mr-1">
                        {toolGroup.name}
                      </Badge>
                    ) : (
                      <Badge key={toolId} variant="secondary" className="text-xs mr-1">
                        {toolId}
                      </Badge>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No tools selected</p>
              )}
            </div>

            <div>
              <h4 className="font-medium text-sm">Data Sources ({selectedDataSources.length})</h4>
              {selectedDataSources.length > 0 ? (
                <div className="mt-2 space-y-1">
                  {selectedDataSources.map(dataSource => (
                    <Badge key={dataSource.id} variant="outline" className="text-xs mr-1">
                      {dataSource.name}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No data sources connected</p>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}






