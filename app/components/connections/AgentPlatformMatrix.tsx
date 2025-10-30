/**
 * Agent-Platform Matrix Component
 * 
 * Matrix view showing agent assignments across all platforms
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { 
  Bot, 
  Globe, 
  MessageSquare, 
  Instagram, 
  Facebook,
  Users,
  Settings,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { usePlatforms } from '../../hooks/api/usePlatforms';
import { useAgents } from '../../hooks/api/useAgents';
import { useAssignAgentToPlatform, useUnassignAgentFromPlatform } from '../../hooks/api/usePlatforms';
import type { PlatformInfo } from '../../types/platforms';

const PLATFORM_ICONS = {
  web_chat: Globe,
  whatsapp: MessageSquare,
  instagram: Instagram,
  messenger: Facebook,
} as const;

const PLATFORM_COLORS = {
  web_chat: 'text-blue-600',
  whatsapp: 'text-green-600',
  instagram: 'text-pink-600',
  messenger: 'text-blue-600',
} as const;

interface AgentPlatformMatrixProps {
  onAgentClick?: (agentId: string) => void;
  onPlatformClick?: (platformId: string) => void;
}

export function AgentPlatformMatrix({ onAgentClick, onPlatformClick }: AgentPlatformMatrixProps) {
  const [selectedAssignments, setSelectedAssignments] = useState<Record<string, string[]>>({});
  const [bulkMode, setBulkMode] = useState(false);
  
  const { data: platformsData, isLoading: platformsLoading } = usePlatforms();
  const { data: agents, isLoading: agentsLoading } = useAgents();
  const assignMutation = useAssignAgentToPlatform();
  const unassignMutation = useUnassignAgentFromPlatform();
  
  const platforms = platformsData?.platforms || [];
  const agentsList = agents || [];
  
  const handleAssignmentChange = (agentId: string, platformId: string, assigned: boolean) => {
    if (bulkMode) {
      setSelectedAssignments(prev => ({
        ...prev,
        [agentId]: assigned 
          ? [...(prev[agentId] || []), platformId]
          : (prev[agentId] || []).filter(id => id !== platformId)
      }));
    } else {
      // Immediate assignment
      if (assigned) {
        assignMutation.mutate({ platformId, agentId });
      } else {
        unassignMutation.mutate(platformId);
      }
    }
  };
  
  const handleBulkAssign = async () => {
    const assignments = Object.entries(selectedAssignments);
    
    for (const [agentId, platformIds] of assignments) {
      for (const platformId of platformIds) {
        await assignMutation.mutateAsync({ platformId, agentId });
      }
    }
    
    setSelectedAssignments({});
    setBulkMode(false);
  };
  
  const handleBulkUnassign = async () => {
    const assignments = Object.entries(selectedAssignments);
    
    for (const [agentId, platformIds] of assignments) {
      for (const platformId of platformIds) {
        await unassignMutation.mutateAsync(platformId);
      }
    }
    
    setSelectedAssignments({});
    setBulkMode(false);
  };
  
  const isAgentAssignedToPlatform = (agentId: string, platformId: string) => {
    const platform = platforms.find(p => p.id === platformId);
    return platform?.agent_id === agentId;
  };
  
  const getAgentStats = (agentId: string) => {
    const assignedPlatforms = platforms.filter(p => p.agent_id === agentId);
    return {
      platformCount: assignedPlatforms.length,
      activeChats: assignedPlatforms.reduce((sum, p) => sum + (p.stats?.active_chats || 0), 0),
      totalMessages: assignedPlatforms.reduce((sum, p) => sum + (p.stats?.total_messages || 0), 0)
    };
  };
  
  const getPlatformStats = (platformId: string) => {
    const platform = platforms.find(p => p.id === platformId);
    return {
      status: platform?.status || 'disconnected',
      health: platform?.health || 'unknown',
      activeChats: platform?.stats?.active_chats || 0,
      assignedAgent: platform?.agent_id
    };
  };
  
  if (platformsLoading || agentsLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Agent-Platform Matrix</CardTitle>
          <CardDescription>
            Loading agent assignments...
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Agent-Platform Matrix</CardTitle>
            <CardDescription>
              Manage agent assignments across all platforms
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant={bulkMode ? "default" : "outline"}
              size="sm"
              onClick={() => setBulkMode(!bulkMode)}
            >
              {bulkMode ? 'Exit Bulk Mode' : 'Bulk Mode'}
            </Button>
            {bulkMode && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkAssign}
                  disabled={Object.keys(selectedAssignments).length === 0}
                >
                  Apply Assignments
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkUnassign}
                  disabled={Object.keys(selectedAssignments).length === 0}
                >
                  Remove Assignments
                </Button>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-64">Agent</TableHead>
                {platforms.map((platform) => {
                  const PlatformIcon = PLATFORM_ICONS[platform.type as keyof typeof PLATFORM_ICONS];
                  const platformColor = PLATFORM_COLORS[platform.type as keyof typeof PLATFORM_COLORS];
                  const stats = getPlatformStats(platform.id);
                  
                  return (
                    <TableHead key={platform.id} className="text-center min-w-32">
                      <div 
                        className="flex flex-col items-center space-y-1 cursor-pointer hover:bg-gray-50 p-2 rounded"
                        onClick={() => onPlatformClick?.(platform.id)}
                      >
                        <PlatformIcon className={`h-5 w-5 ${platformColor}`} />
                        <span className="text-sm font-medium">{platform.name}</span>
                        <div className="flex items-center space-x-1">
                          {stats.status === 'connected' ? (
                            <CheckCircle className="h-3 w-3 text-green-500" />
                          ) : stats.status === 'error' ? (
                            <AlertCircle className="h-3 w-3 text-red-500" />
                          ) : (
                            <XCircle className="h-3 w-3 text-gray-400" />
                          )}
                          <span className="text-xs text-gray-500">
                            {stats.activeChats} chats
                          </span>
                        </div>
                      </div>
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {agentsList.map((agent) => {
                const stats = getAgentStats(agent.id);
                
                return (
                  <TableRow key={agent.id}>
                    <TableCell>
                      <div 
                        className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded"
                        onClick={() => onAgentClick?.(agent.id)}
                      >
                        <Bot className="h-5 w-5 text-gray-600" />
                        <div>
                          <div className="font-medium">{agent.name}</div>
                          <div className="text-sm text-gray-500">
                            {stats.platformCount} platforms • {stats.activeChats} active chats
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    {platforms.map((platform) => {
                      const isAssigned = isAgentAssignedToPlatform(agent.id, platform.id);
                      const isSelected = selectedAssignments[agent.id]?.includes(platform.id);
                      
                      return (
                        <TableCell key={platform.id} className="text-center">
                          <div className="flex justify-center">
                            <Checkbox
                              checked={bulkMode ? isSelected : isAssigned}
                              onCheckedChange={(checked) => 
                                handleAssignmentChange(agent.id, platform.id, !!checked)
                              }
                              className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                            />
                          </div>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        
        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-4 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {agentsList.length}
            </div>
            <div className="text-sm text-gray-500">Total Agents</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {platforms.filter(p => p.agent_id).length}
            </div>
            <div className="text-sm text-gray-500">Assigned Platforms</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {platforms.filter(p => p.status === 'connected').length}
            </div>
            <div className="text-sm text-gray-500">Connected Platforms</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {platforms.reduce((sum, p) => sum + (p.stats?.active_chats || 0), 0)}
            </div>
            <div className="text-sm text-gray-500">Total Active Chats</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}




