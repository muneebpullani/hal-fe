import { Link } from 'react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../components/ui/empty';
import { Plus, MoreHorizontal, Zap, Database, Settings, Pause, Play, Bot, Trash2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../components/ui/dropdown-menu';
import { useAgents, type AgentApiResponse } from '../hooks/api/useAgents';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('AGENTS');

// Component data type
interface AgentData {
  agent_id: string;
  name: string;
  description: string;
  status: string;
  last_active: string;
  tools: string[];
  data_sources: string[];
  initials: string;
  color: string;
  engine: string;
  labels: string[];
  model_configuration: {
    provider: string;
    model_id: string;
  };
}

// Function to transform API response to component data
function transformAgentData(apiAgent: AgentApiResponse): AgentData {

  // Generate initials from agent name
  const initials = apiAgent.name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Calculate time ago from updated_at timestamp
  const now = Math.floor(Date.now() / 1000);
  const timeDiff = now - apiAgent.updated_at;
  const hoursAgo = Math.floor(timeDiff / 3600);
  const daysAgo = Math.floor(hoursAgo / 24);
  
  let lastActive: string;
  if (daysAgo > 0) {
    lastActive = `${daysAgo} day${daysAgo > 1 ? 's' : ''} ago`;
  } else if (hoursAgo > 0) {
    lastActive = `${hoursAgo} hour${hoursAgo > 1 ? 's' : ''} ago`;
  } else {
    lastActive = 'Just now';
  }

  // Map tools from toolsets array (handle null version)
  const tools = apiAgent.version?.toolsets?.map(tool => tool.id || tool.name) || [];

  // Use actual data sources from API response (handle null version)
  const dataSources = apiAgent.version?.data_sources?.map(ds => ds.name) || [];

  // Use default theme colors
  const color = 'bg-primary';

  return {
    agent_id: apiAgent.agent_id,
    name: apiAgent.name,
    description: apiAgent.description,
    status: apiAgent.status,
    last_active: lastActive,
    tools,
    data_sources: dataSources,
    initials,
    color,
    engine: apiAgent.engine,
    labels: apiAgent.labels,
    model_configuration: apiAgent.version?.model_configuration || { provider: 'unknown', model_id: 'unknown' }
  };
}


function AgentCard({ agent }: { agent: AgentData }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-full ${agent.color} flex items-center justify-center text-primary-foreground font-semibold text-sm`}>
              {agent.initials}
            </div>
            <div>
              <CardTitle className="text-lg font-semibold">{agent.name}</CardTitle>
              <div className="flex items-center space-x-2 mt-1">
                <Badge 
                  variant={agent.status === 'active' ? 'default' : 'secondary'}
                >
                  {agent.status}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {agent.engine}
                </Badge>
                <span className="text-sm text-muted-foreground">{agent.last_active}</span>
              </div>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link to={`/agents/${agent.agent_id}/configure`}>
                  <Settings className="h-4 w-4 mr-2" />
                  Configure
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <CardDescription className="mt-2">
          {agent.description.length > 80 ? `${agent.description.substring(0, 80)}...` : agent.description}
        </CardDescription>
        
        {/* Model Configuration */}
        <div className="mt-1">
          <Badge variant="outline" className="text-xs">
            {agent.model_configuration.provider.toLowerCase()} • {agent.model_configuration.model_id}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4 pt-1">
        {/* Tools Section */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Zap className="h-4 w-4" />
            <span className="text-sm font-medium">Tools</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {agent.tools.length > 0 ? (
              agent.tools.map((tool, index) => (
                <Badge key={index} variant="outline" className="whitespace-nowrap flex-shrink-0">
                  {tool}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-muted-foreground">No tools configured</span>
            )}
          </div>
        </div>

        {/* Data Sources Section */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Database className="h-4 w-4" />
            <span className="text-sm font-medium">Data Sources</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {agent.data_sources.map((source, index) => (
              <Badge key={index} variant="outline" className="whitespace-nowrap flex-shrink-0">
                {source}
              </Badge>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2 pt-2">
          <Button variant="default" size="sm" className="flex-1" asChild>
            <Link to={`/agents/${agent.agent_id}/configure`}>
              <Settings className="h-4 w-4 mr-2" />
              Configure
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Agents() {
  const { data: apiAgents, isLoading, error } = useAgents();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Agents</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage your AI agents
            </p>
          </div>
          <Button asChild>
            <Link to="/agents/create">
              <Plus className="w-4 h-4 mr-2" />
              Create Agent
            </Link>
          </Button>
        </div>
        <div className="flex justify-center items-center h-64">
          <LoadingSpinner />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Agents</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage your AI agents
            </p>
          </div>
          <Button asChild>
            <Link to="/agents/create">
              <Plus className="w-4 h-4 mr-2" />
              Create Agent
            </Link>
          </Button>
        </div>
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <p className="text-red-600 mb-2">Failed to load agents</p>
            <p className="text-sm text-muted-foreground">
              {error instanceof Error ? error.message : 'Unknown error occurred'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Transform API data to component data
  const agents = (apiAgents || []).map(transformAgentData);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Agents</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage your AI agents
          </p>
        </div>
        <Button asChild>
          <Link to="/agents/create">
            <Plus className="w-4 h-4 mr-2" />
            Create Agent
          </Link>
        </Button>
      </div>

      {/* Agent Cards Grid */}
      {agents.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent: AgentData) => (
            <AgentCard key={agent.agent_id} agent={agent} />
          ))}
        </div>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Bot className="h-6 w-6" />
            </EmptyMedia>
            <EmptyTitle>No agents found</EmptyTitle>
            <EmptyDescription>
              You haven't created any AI agents yet. Get started by creating your first agent to automate tasks and workflows.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild>
              <Link to="/agents/create">
                <Plus className="w-4 h-4 mr-2" />
                Create your first agent
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}

export function ErrorBoundary() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Plus className="w-8 h-8 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Error Loading Agents
        </h1>
        <p className="text-gray-600 mb-8">
          We encountered an error while loading the agents page. Please try refreshing the page or contact support if the problem persists.
        </p>
        <div className="space-y-4">
          <Button
            onClick={() => window.location.reload()}
            className="w-full bg-gray-900 hover:bg-gray-800"
          >
            Refresh Page
          </Button>
        </div>
      </div>
    </div>
  );
}
