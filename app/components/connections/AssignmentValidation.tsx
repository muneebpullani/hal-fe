/**
 * Assignment Validation Component
 * 
 * Validates agent assignments and provides feedback on conflicts and issues
 */

import { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '../ui/alert';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  Info, 
  Bot, 
  MessageSquare,
  Users,
  Clock,
  Activity
} from 'lucide-react';
import { usePlatforms } from '../../hooks/api/usePlatforms';
import { useAgents } from '../../hooks/api/useAgents';
import type { PlatformInfo } from '../../types/platforms';

interface AssignmentValidationProps {
  agentId: string;
  platformId: string;
  onValidationChange?: (isValid: boolean, issues: ValidationIssue[]) => void;
}

interface ValidationIssue {
  type: 'error' | 'warning' | 'info';
  message: string;
  action?: string;
  onAction?: () => void;
}

interface AgentAvailability {
  isAvailable: boolean;
  currentAssignments: string[];
  workload: number;
  lastActivity?: string;
}

interface PlatformCompatibility {
  isCompatible: boolean;
  requirements: string[];
  currentAgent?: string;
}

export function AssignmentValidation({ 
  agentId, 
  platformId, 
  onValidationChange 
}: AssignmentValidationProps) {
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  
  const { data: platformsData } = usePlatforms();
  const { data: agents } = useAgents();
  
  const platforms = platformsData?.platforms || [];
  const agentsList = agents || [];
  
  const targetAgent = agentsList.find(a => a.id === agentId);
  const targetPlatform = platforms.find(p => p.id === platformId);
  
  useEffect(() => {
    if (agentId && platformId) {
      validateAssignment();
    }
  }, [agentId, platformId, platforms, agentsList]);
  
  const validateAssignment = async () => {
    setIsValidating(true);
    const issues: ValidationIssue[] = [];
    
    try {
      // Check agent availability
      const agentAvailability = checkAgentAvailability(agentId);
      if (!agentAvailability.isAvailable) {
        issues.push({
          type: 'error',
          message: 'Agent is not available for assignment',
          action: 'Check agent status'
        });
      }
      
      // Check platform compatibility
      const platformCompatibility = checkPlatformCompatibility(platformId);
      if (!platformCompatibility.isCompatible) {
        issues.push({
          type: 'error',
          message: 'Platform is not compatible with agent assignment',
          action: 'Check platform status'
        });
      }
      
      // Check for conflicts
      const conflicts = checkAssignmentConflicts(agentId, platformId);
      issues.push(...conflicts);
      
      // Check workload
      const workloadIssues = checkWorkloadIssues(agentId);
      issues.push(...workloadIssues);
      
      // Check platform requirements
      const requirementIssues = checkPlatformRequirements(platformId);
      issues.push(...requirementIssues);
      
      setValidationIssues(issues);
      onValidationChange?.(issues.filter(i => i.type === 'error').length === 0, issues);
      
    } catch (error) {
      issues.push({
        type: 'error',
        message: 'Failed to validate assignment'
      });
      setValidationIssues(issues);
      onValidationChange?.(false, issues);
    } finally {
      setIsValidating(false);
    }
  };
  
  const checkAgentAvailability = (agentId: string): AgentAvailability => {
    const agent = agentsList.find(a => a.id === agentId);
    if (!agent) {
      return { isAvailable: false, currentAssignments: [], workload: 0 };
    }
    
    const currentAssignments = platforms
      .filter(p => p.agent_id === agentId)
      .map(p => p.id);
    
    const workload = platforms
      .filter(p => p.agent_id === agentId)
      .reduce((sum, p) => sum + (p.stats?.active_chats || 0), 0);
    
    return {
      isAvailable: agent.status === 'active',
      currentAssignments,
      workload,
      lastActivity: agent.lastUsed
    };
  };
  
  const checkPlatformCompatibility = (platformId: string): PlatformCompatibility => {
    const platform = platforms.find(p => p.id === platformId);
    if (!platform) {
      return { isCompatible: false, requirements: [] };
    }
    
    const requirements = [];
    if (!platform.enabled) requirements.push('Platform must be enabled');
    if (platform.status === 'error') requirements.push('Platform must be healthy');
    
    return {
      isCompatible: platform.enabled && platform.status !== 'error',
      requirements,
      currentAgent: platform.agent_id
    };
  };
  
  const checkAssignmentConflicts = (agentId: string, platformId: string): ValidationIssue[] => {
    const issues: ValidationIssue[] = [];
    
    // Check if agent is already assigned to this platform
    const currentAssignment = platforms.find(p => p.id === platformId)?.agent_id;
    if (currentAssignment === agentId) {
      issues.push({
        type: 'info',
        message: 'Agent is already assigned to this platform'
      });
    }
    
    // Check if agent is assigned to too many platforms
    const agentAssignments = platforms.filter(p => p.agent_id === agentId);
    if (agentAssignments.length >= 5) {
      issues.push({
        type: 'warning',
        message: 'Agent is assigned to many platforms, which may impact performance'
      });
    }
    
    return issues;
  };
  
  const checkWorkloadIssues = (agentId: string): ValidationIssue[] => {
    const issues: ValidationIssue[] = [];
    
    const agentAssignments = platforms.filter(p => p.agent_id === agentId);
    const totalActiveChats = agentAssignments.reduce((sum, p) => sum + (p.stats?.active_chats || 0), 0);
    
    if (totalActiveChats > 100) {
      issues.push({
        type: 'warning',
        message: 'Agent has high workload with many active chats'
      });
    }
    
    if (totalActiveChats > 200) {
      issues.push({
        type: 'error',
        message: 'Agent workload is too high for additional assignments'
      });
    }
    
    return issues;
  };
  
  const checkPlatformRequirements = (platformId: string): ValidationIssue[] => {
    const issues: ValidationIssue[] = [];
    const platform = platforms.find(p => p.id === platformId);
    
    if (!platform) return issues;
    
    // Check platform-specific requirements
    if (platform.type === 'whatsapp' && !platform.config.access_token) {
      issues.push({
        type: 'error',
        message: 'WhatsApp platform requires access token configuration'
      });
    }
    
    if (platform.type === 'instagram' && (!platform.config.access_token || !platform.config.page_id)) {
      issues.push({
        type: 'error',
        message: 'Instagram platform requires access token and page ID'
      });
    }
    
    if (platform.health === 'degraded') {
      issues.push({
        type: 'warning',
        message: 'Platform health is degraded, may affect message delivery'
      });
    }
    
    return issues;
  };
  
  const getIssueIcon = (type: ValidationIssue['type']) => {
    switch (type) {
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case 'info':
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };
  
  const getIssueColor = (type: ValidationIssue['type']) => {
    switch (type) {
      case 'error':
        return 'border-red-200 bg-red-50';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50';
      case 'info':
        return 'border-blue-200 bg-blue-50';
    }
  };
  
  if (isValidating) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="flex items-center space-x-2">
            <Activity className="h-5 w-5 animate-spin text-blue-500" />
            <span>Validating assignment...</span>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  if (!agentId || !platformId) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <Info className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-500">Select an agent and platform to validate assignment</p>
        </CardContent>
      </Card>
    );
  }
  
  const errorCount = validationIssues.filter(i => i.type === 'error').length;
  const warningCount = validationIssues.filter(i => i.type === 'warning').length;
  const infoCount = validationIssues.filter(i => i.type === 'info').length;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <CheckCircle className="h-5 w-5 text-green-500" />
          <span>Assignment Validation</span>
        </CardTitle>
        <CardDescription>
          Validating assignment of {targetAgent?.name} to {targetPlatform?.name}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Validation Summary */}
        <div className="flex items-center space-x-4">
          <Badge variant={errorCount > 0 ? "destructive" : "default"}>
            {errorCount} Errors
          </Badge>
          <Badge variant={warningCount > 0 ? "secondary" : "outline"}>
            {warningCount} Warnings
          </Badge>
          <Badge variant="outline">
            {infoCount} Info
          </Badge>
        </div>
        
        {/* Validation Issues */}
        {validationIssues.length > 0 ? (
          <div className="space-y-3">
            {validationIssues.map((issue, index) => (
              <Alert key={index} className={getIssueColor(issue.type)}>
                <div className="flex items-start space-x-2">
                  {getIssueIcon(issue.type)}
                  <div className="flex-1">
                    <AlertDescription>{issue.message}</AlertDescription>
                    {issue.action && (
                      <Button
                        variant="link"
                        size="sm"
                        className="p-0 h-auto mt-1"
                        onClick={issue.onAction}
                      >
                        {issue.action}
                      </Button>
                    )}
                  </div>
                </div>
              </Alert>
            ))}
          </div>
        ) : (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <AlertDescription>
              Assignment is valid and ready to proceed
            </AlertDescription>
          </Alert>
        )}
        
        {/* Agent and Platform Info */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div>
            <h4 className="font-medium mb-2">Agent Information</h4>
            <div className="space-y-1 text-sm">
              <div className="flex items-center space-x-2">
                <Bot className="h-4 w-4 text-gray-400" />
                <span>{targetAgent?.name}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-gray-400" />
                <span>{platforms.filter(p => p.agent_id === agentId).length} platforms</span>
              </div>
              <div className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4 text-gray-400" />
                <span>
                  {platforms
                    .filter(p => p.agent_id === agentId)
                    .reduce((sum, p) => sum + (p.stats?.active_chats || 0), 0)} active chats
                </span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">Platform Information</h4>
            <div className="space-y-1 text-sm">
              <div className="flex items-center space-x-2">
                <MessageSquare className="h-4 w-4 text-gray-400" />
                <span>{targetPlatform?.name}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Activity className="h-4 w-4 text-gray-400" />
                <span className="capitalize">{targetPlatform?.status}</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-gray-400" />
                <span className="capitalize">{targetPlatform?.health}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}




