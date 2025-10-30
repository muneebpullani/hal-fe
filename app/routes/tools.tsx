import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Spinner } from '../components/ui/spinner';
import { Settings, Search } from 'lucide-react';
import { useToolsExtras } from '../hooks/api/useAgents';
import { useState, useMemo } from 'react';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('TOOLS');

export default function Tools() {
  const { data: toolsData, isLoading: toolsLoading } = useToolsExtras();
  const [searchQuery, setSearchQuery] = useState('');

  // Filter tools based on search query
  const filteredTools = useMemo(() => {
    if (!toolsData || !searchQuery.trim()) {
      return toolsData || [];
    }

    const query = searchQuery.toLowerCase();
    return toolsData.filter(tool => 
      tool.name.toLowerCase().includes(query) ||
      tool.description.toLowerCase().includes(query) ||
      tool.category.toLowerCase().includes(query) ||
      tool.labels.some(label => label.toLowerCase().includes(query))
    );
  }, [toolsData, searchQuery]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Tools Registry</h1>
        <p className="text-muted-foreground">
          Browse and explore available AI tools and capabilities
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search tools by name, description, category, or tags..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {toolsLoading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner className="size-6" />
          <span className="ml-2 text-muted-foreground">Loading tools...</span>
        </div>
      ) : filteredTools && filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTools.map((toolGroup) => (
            <div
              key={toolGroup.id}
              className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors"
            >
              <div className="flex-1 space-y-2">
                <div className="flex items-center space-x-2">
                  <h4 className="font-medium">{toolGroup.name}</h4>
                  <Badge variant="secondary" className="text-xs">
                    {toolGroup.category}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {toolGroup.description}
                </p>
                {toolGroup.labels && toolGroup.labels.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {toolGroup.labels.map((label, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {label}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <Settings className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">
            {searchQuery.trim() ? 'No tools found' : 'No tools available'}
          </h3>
          <p className="text-muted-foreground">
            {searchQuery.trim() 
              ? `No tools match "${searchQuery}". Try adjusting your search terms.`
              : 'No tools are currently available in the registry.'
            }
          </p>
        </div>
      )}
    </div>
  );
}










