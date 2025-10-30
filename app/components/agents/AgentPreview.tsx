import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Separator } from '../ui/separator';
import { Button } from '../ui/button';
import { Bot } from 'lucide-react';
import { useToolsExtras, type ToolGroup } from '../../hooks/api/useAgents';
import type { ReactNode } from 'react';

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
  modelConfiguration?: {
    provider: string;
    modelId: string;
  };
  actionButton?: ReactNode;
}

export function AgentPreview({ name, description, selectedTools, selectedDataSources, modelConfiguration, actionButton }: AgentPreviewProps) {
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
            {modelConfiguration && (
              <div>
                <h4 className="font-medium text-sm">Model Configuration</h4>
                <div className="mt-2 flex items-center space-x-2">
                  <Badge variant="default" className="text-xs">
                    {modelConfiguration.provider}
                  </Badge>
                  <span className="text-sm text-muted-foreground">•</span>
                  <span className="text-sm text-muted-foreground">
                    {modelConfiguration.modelId}
                  </span>
                </div>
              </div>
            )}

            <div>
              <h4 className="font-medium text-sm">Tools ({selectedTools.length})</h4>
              {selectedTools.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1">
                  {selectedTools.map(toolId => {
                    const toolGroup = toolsData?.find(group => group.id === toolId);
                    return toolGroup ? (
                      <Badge key={toolId} variant="outline" className="text-xs">
                        {toolGroup.name}
                      </Badge>
                    ) : (
                      <Badge key={toolId} variant="outline" className="text-xs">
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
                <div className="mt-2 flex flex-wrap gap-1">
                  {selectedDataSources.map((dataSource, index) => (
                    <Badge key={`${dataSource.id}-${index}`} variant="outline" className="text-xs">
                      {dataSource.name || dataSource.id || 'Unnamed Data Source'}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No data sources connected</p>
              )}
            </div>
          </div>
          
          {/* Action Button */}
          {actionButton && (
            <>
              <Separator className="my-4" />
              <div className="pt-2">
                {actionButton}
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}






