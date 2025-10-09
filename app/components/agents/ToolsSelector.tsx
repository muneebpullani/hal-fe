import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Zap } from 'lucide-react';
import { useToolsExtras, type ToolGroup } from '../../hooks/api/useAgents';

interface ToolsSelectorProps {
  selectedTools: string[];
  onToolToggle: (toolId: string) => void;
}

export function ToolsSelector({ selectedTools, onToolToggle }: ToolsSelectorProps) {
  const { data: toolsData, isLoading: toolsLoading } = useToolsExtras();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center space-x-2">
          <Zap className="h-5 w-5 text-primary" />
          <CardTitle>Tools & Capabilities</CardTitle>
        </div>
        <CardDescription>
          Select tools your agent can use to perform tasks
        </CardDescription>
      </CardHeader>
      <CardContent>
        {toolsLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
            <span className="ml-2 text-muted-foreground">Loading tools...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {toolsData?.map((toolGroup) => (
              <div
                key={toolGroup.id}
                className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors cursor-pointer"
                onClick={() => onToolToggle(toolGroup.id)}
              >
                <Checkbox
                  checked={selectedTools.includes(toolGroup.id)}
                  onChange={() => onToolToggle(toolGroup.id)}
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium">{toolGroup.name}</h4>
                    <Badge variant="secondary" className="text-xs">
                      {toolGroup.category}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {toolGroup.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}









