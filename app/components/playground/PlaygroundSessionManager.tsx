import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { Badge } from '~/components/ui/badge';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { Textarea } from '~/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select';
import { Separator } from '~/components/ui/separator';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Loader2, Play, Settings, Trash2, Clock, Bot, Code2 } from 'lucide-react';
import { usePlayground } from '~/hooks/api/usePlayground';
import type { PlaygroundConfigOverrides } from '~/types/playground';

export function PlaygroundSessionManager() {
  const {
    session,
    config,
    loading,
    error,
    createSession,
    updateAgent,
    setConfig,
    extendSession,
    deleteSession,
  } = usePlayground();

  const [agentId, setAgentId] = useState('');
  const [version, setVersion] = useState('');
  const [systemPrompts, setSystemPrompts] = useState({
    base: '',
    context: '',
    guardrails: '',
  });

  const handleCreateSession = async () => {
    try {
      await createSession();
    } catch (err) {
      console.error('Failed to create session:', err);
    }
  };

  const handleUpdateAgent = async () => {
    if (!agentId || !version) return;
    
    try {
      await updateAgent(agentId, version);
    } catch (err) {
      console.error('Failed to update agent:', err);
    }
  };

  const handleSetConfig = async () => {
    const overrides: PlaygroundConfigOverrides = {
      system_prompts: systemPrompts,
    };

    try {
      await setConfig(overrides);
    } catch (err) {
      console.error('Failed to set config:', err);
    }
  };

  const handleExtendSession = async () => {
    try {
      await extendSession();
    } catch (err) {
      console.error('Failed to extend session:', err);
    }
  };

  const handleDeleteSession = async () => {
    try {
      await deleteSession();
    } catch (err) {
      console.error('Failed to delete session:', err);
    }
  };

  const formatExpirationTime = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* Session Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Play className="h-5 w-5" />
            Playground Session
          </CardTitle>
          <CardDescription>
            Create and manage your playground session for testing agent configurations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {!session ? (
            <div className="text-center py-8">
              <Bot className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No Active Session</h3>
              <p className="text-muted-foreground mb-4">
                Create a playground session to start experimenting with agent configurations
              </p>
              <Button onClick={handleCreateSession} disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Session
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Session Info */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Active Session</h3>
                  <p className="text-sm text-muted-foreground">
                    ID: {session.session_id}
                  </p>
                </div>
                <Badge variant="outline">
                  <Clock className="mr-1 h-3 w-3" />
                  Expires: {formatExpirationTime(session.expires_at)}
                </Badge>
              </div>

              {/* Agent Selection */}
              <div className="space-y-2">
                <Label htmlFor="agent-id">Agent ID</Label>
                <Input
                  id="agent-id"
                  value={agentId}
                  onChange={(e) => setAgentId(e.target.value)}
                  placeholder="Enter agent ID"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="version">Version</Label>
                <Input
                  id="version"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="Enter version"
                />
              </div>

              <Button onClick={handleUpdateAgent} disabled={loading || !agentId || !version}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Update Agent
              </Button>

              <Separator />

              {/* Session Actions */}
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleExtendSession} disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Extend Session
                </Button>
                <Button variant="destructive" onClick={handleDeleteSession} disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Session
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Configuration Overrides */}
      {session && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Configuration Overrides
            </CardTitle>
            <CardDescription>
              Override system prompts and tool schemas for testing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="base-prompt">Base System Prompt</Label>
                <Textarea
                  id="base-prompt"
                  value={systemPrompts.base}
                  onChange={(e) => setSystemPrompts(prev => ({ ...prev, base: e.target.value }))}
                  placeholder="Enter base system prompt..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="context-prompt">Context Prompt</Label>
                <Textarea
                  id="context-prompt"
                  value={systemPrompts.context}
                  onChange={(e) => setSystemPrompts(prev => ({ ...prev, context: e.target.value }))}
                  placeholder="Enter context prompt..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="guardrails-prompt">Guardrails Prompt</Label>
                <Textarea
                  id="guardrails-prompt"
                  value={systemPrompts.guardrails}
                  onChange={(e) => setSystemPrompts(prev => ({ ...prev, guardrails: e.target.value }))}
                  placeholder="Enter guardrails prompt..."
                  rows={3}
                />
              </div>

              <Button onClick={handleSetConfig} disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Apply Configuration
              </Button>
            </div>

            {config && (
              <div className="mt-4 p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">Current Configuration</h4>
                <pre className="text-sm text-muted-foreground overflow-auto">
                  {JSON.stringify(config, null, 2)}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}



