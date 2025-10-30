/**
 * Agent Assignment Modal Component
 * 
 * Modal for assigning agents to platforms with agent selection and validation
 */

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { 
  Loader2, 
  AlertCircle, 
  CheckCircle, 
  Bot, 
  Users, 
  MessageSquare,
  Clock,
  Activity
} from 'lucide-react';
import { useAssignAgentToPlatform, useUnassignAgentFromPlatform } from '../../hooks/api/usePlatforms';
import { useAgents } from '../../hooks/api/useAgents';
import type { PlatformInfo } from '../../types/platforms';

interface AgentAssignmentModalProps {
  platform: PlatformInfo | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (platform: PlatformInfo) => void;
}

interface AgentInfo {
  id: string;
  name: string;
  description?: string;
  status: 'active' | 'inactive' | 'draft';
  lastUsed?: string;
  messageCount?: number;
}

export function AgentAssignmentModal({ platform, open, onOpenChange, onSuccess }: AgentAssignmentModalProps) {
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [assignmentReason, setAssignmentReason] = useState<string>('');
  
  const assignMutation = useAssignAgentToPlatform();
  const unassignMutation = useUnassignAgentFromPlatform();
  const { data: agentsData, isLoading: agentsLoading, error: agentsError } = useAgents();
  
  const agents = agentsData || [];
  
  // Set current agent when platform changes
  useEffect(() => {
    if (platform?.agent_id) {
      setSelectedAgentId(platform.agent_id);
    } else {
      setSelectedAgentId('');
    }
  }, [platform?.agent_id]);
  
  if (!platform) return null;
  
  const handleAssign = async () => {
    if (!selectedAgentId) return;
    
    try {
      await assignMutation.mutateAsync({
        platformId: platform.id,
        agentId: selectedAgentId
      });
      
      onSuccess?.(platform);
      onOpenChange(false);
      
      // Reset form
      setAssignmentReason('');
    } catch (error) {
      // Error handling is done by the mutation hook
    }
  };
  
  const handleUnassign = async () => {
    try {
      await unassignMutation.mutateAsync(platform.id);
      
      onSuccess?.(platform);
      onOpenChange(false);
      
      // Reset form
      setSelectedAgentId('');
      setAssignmentReason('');
    } catch (error) {
      // Error handling is done by the mutation hook
    }
  };
  
  const handleCancel = () => {
    onOpenChange(false);
    setAssignmentReason('');
  };
  
  const selectedAgent = agents.find(agent => agent.id === selectedAgentId);
  const currentAgent = agents.find(agent => agent.id === platform.agent_id);
  
  const formatLastUsed = (timestamp?: string) => {
    if (!timestamp) return 'Never used';
    
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays}d ago`;
    } catch {
      return 'Unknown';
    }
  };
  
  const getAgentStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'inactive':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assign Agent to {platform.name}</DialogTitle>
          <DialogDescription>
            Choose an AI agent to handle messages from {platform.name}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Current Assignment */}
          {currentAgent && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Bot className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-medium text-blue-900">Currently Assigned</div>
                    <div className="text-sm text-blue-700">{currentAgent.name}</div>
                  </div>
                </div>
                <Badge className={getAgentStatusColor(currentAgent.status)}>
                  {currentAgent.status}
                </Badge>
              </div>
            </div>
          )}
          
          {/* Agent Selection */}
          <div className="space-y-3">
            <Label htmlFor="agent-select">Select Agent</Label>
            
            {agentsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                <span>Loading agents...</span>
              </div>
            ) : agentsError ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Failed to load agents. Please try again.
                </AlertDescription>
              </Alert>
            ) : agents.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  No agents available. Create an agent first to assign it to platforms.
                </AlertDescription>
              </Alert>
            ) : (
              <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose an agent..." />
                </SelectTrigger>
                <SelectContent>
                  {agents.map((agent) => (
                    <SelectItem key={agent.id} value={agent.id}>
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center space-x-2">
                          <Bot className="h-4 w-4" />
                          <span>{agent.name}</span>
                        </div>
                        <Badge 
                          variant="outline" 
                          className={`ml-2 ${getAgentStatusColor(agent.status)}`}
                        >
                          {agent.status}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          
          {/* Selected Agent Details */}
          {selectedAgent && (
            <div className="bg-gray-50 border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Bot className="h-4 w-4 text-gray-600" />
                  <span className="font-medium">{selectedAgent.name}</span>
                </div>
                <Badge className={getAgentStatusColor(selectedAgent.status)}>
                  {selectedAgent.status}
                </Badge>
              </div>
              
              {selectedAgent.description && (
                <p className="text-sm text-gray-600">{selectedAgent.description}</p>
              )}
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span>Last used: {formatLastUsed(selectedAgent.lastUsed)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MessageSquare className="h-4 w-4 text-gray-400" />
                  <span>Messages: {selectedAgent.messageCount || 0}</span>
                </div>
              </div>
            </div>
          )}
          
          {/* Assignment Reason */}
          <div className="space-y-2">
            <Label htmlFor="assignment-reason">Assignment Reason (Optional)</Label>
            <textarea
              id="assignment-reason"
              className="w-full min-h-[80px] px-3 py-2 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Why are you assigning this agent to this platform?"
              value={assignmentReason}
              onChange={(e) => setAssignmentReason(e.target.value)}
            />
          </div>
          
          {/* Assignment Conflicts */}
          {selectedAgent && selectedAgent.id !== platform.agent_id && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This agent is currently assigned to other platforms. 
                Assigning it to {platform.name} will handle messages from both platforms.
              </AlertDescription>
            </Alert>
          )}
        </div>
        
        {/* Action Buttons */}
        <div className="flex justify-end space-x-2 pt-4">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          
          {platform.agent_id && (
            <Button 
              variant="outline" 
              onClick={handleUnassign}
              disabled={unassignMutation.isPending}
            >
              {unassignMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Unassigning...
                </>
              ) : (
                'Unassign Agent'
              )}
            </Button>
          )}
          
          <Button 
            onClick={handleAssign}
            disabled={!selectedAgentId || assignMutation.isPending || selectedAgentId === platform.agent_id}
          >
            {assignMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Assigning...
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                {platform.agent_id ? 'Reassign Agent' : 'Assign Agent'}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}




