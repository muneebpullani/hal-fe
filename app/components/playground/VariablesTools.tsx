import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { FieldGroup, InputField, AddButton, TagList } from '~/components/ui/field';
import { Button } from '~/components/ui/button';
import { Input } from '~/components/ui/input';
import { Textarea } from '~/components/ui/textarea';
import { Badge } from '~/components/ui/badge';
import { Separator } from '~/components/ui/separator';
import { Plus, X, Variable, Wrench } from 'lucide-react';

interface Variable {
  name: string;
  description: string;
  defaultValue?: string;
}

interface Tool {
  name: string;
  description: string;
  parameters: Record<string, any>;
}

interface VariablesToolsProps {
  variables?: Variable[];
  tools?: Tool[];
  onVariablesChange?: (variables: Variable[]) => void;
  onToolsChange?: (tools: Tool[]) => void;
}

export function VariablesTools({ 
  variables = [], 
  tools = [], 
  onVariablesChange,
  onToolsChange 
}: VariablesToolsProps) {
  const [newVariable, setNewVariable] = useState({ name: '', description: '', defaultValue: '' });
  const [newTool, setNewTool] = useState({ name: '', description: '', parameters: {} });
  const [showAddVariable, setShowAddVariable] = useState(false);
  const [showAddTool, setShowAddTool] = useState(false);

  const handleAddVariable = () => {
    if (newVariable.name && newVariable.description) {
      const variable: Variable = {
        name: newVariable.name,
        description: newVariable.description,
        defaultValue: newVariable.defaultValue || undefined,
      };
      onVariablesChange?.([...variables, variable]);
      setNewVariable({ name: '', description: '', defaultValue: '' });
      setShowAddVariable(false);
    }
  };

  const handleRemoveVariable = (index: number) => {
    const updated = variables.filter((_, i) => i !== index);
    onVariablesChange?.(updated);
  };

  const handleAddTool = () => {
    if (newTool.name && newTool.description) {
      const tool: Tool = {
        name: newTool.name,
        description: newTool.description,
        parameters: newTool.parameters,
      };
      onToolsChange?.([...tools, tool]);
      setNewTool({ name: '', description: '', parameters: {} });
      setShowAddTool(false);
    }
  };

  const handleRemoveTool = (index: number) => {
    const updated = tools.filter((_, i) => i !== index);
    onToolsChange?.(updated);
  };

  return (
    <div className="space-y-6">
      {/* Variables Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Variable className="h-4 w-4" />
            Variables
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FieldGroup description="Add template variables for dynamic inputs">
            {variables.length > 0 && (
              <div className="space-y-2">
                {variables.map((variable, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{variable.name}</Badge>
                        {variable.defaultValue && (
                          <span className="text-xs text-muted-foreground">
                            Default: {variable.defaultValue}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {variable.description}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveVariable(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {showAddVariable ? (
              <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
                <InputField
                  label="Variable Name"
                  placeholder="e.g., user_name"
                  value={newVariable.name}
                  onChange={(e) => setNewVariable(prev => ({ ...prev, name: e.target.value }))}
                />
                <InputField
                  label="Description"
                  placeholder="Describe what this variable represents"
                  value={newVariable.description}
                  onChange={(e) => setNewVariable(prev => ({ ...prev, description: e.target.value }))}
                />
                <InputField
                  label="Default Value (Optional)"
                  placeholder="Default value if not provided"
                  value={newVariable.defaultValue}
                  onChange={(e) => setNewVariable(prev => ({ ...prev, defaultValue: e.target.value }))}
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleAddVariable}>
                    Add Variable
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setShowAddVariable(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <AddButton onClick={() => setShowAddVariable(true)}>
                Add Variable
              </AddButton>
            )}
          </FieldGroup>
        </CardContent>
      </Card>

      {/* Tools Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Wrench className="h-4 w-4" />
            Tools
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <FieldGroup description="Add custom tools for the agent to use">
            {tools.length > 0 && (
              <div className="space-y-2">
                {tools.map((tool, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{tool.name}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {tool.description}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveTool(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {showAddTool ? (
              <div className="space-y-3 p-3 border rounded-lg bg-muted/50">
                <InputField
                  label="Tool Name"
                  placeholder="e.g., search_database"
                  value={newTool.name}
                  onChange={(e) => setNewTool(prev => ({ ...prev, name: e.target.value }))}
                />
                <InputField
                  label="Description"
                  placeholder="Describe what this tool does"
                  value={newTool.description}
                  onChange={(e) => setNewTool(prev => ({ ...prev, description: e.target.value }))}
                />
                <div className="space-y-2">
                  <label className="text-sm font-medium">Parameters (JSON)</label>
                  <Textarea
                    placeholder='{"query": {"type": "string", "required": true}}'
                    rows={3}
                    value={JSON.stringify(newTool.parameters, null, 2)}
                    onChange={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        setNewTool(prev => ({ ...prev, parameters: parsed }));
                      } catch {
                        // Invalid JSON, keep the text for editing
                      }
                    }}
                  />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleAddTool}>
                    Add Tool
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setShowAddTool(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <AddButton onClick={() => setShowAddTool(true)}>
                Add Tool
              </AddButton>
            )}
          </FieldGroup>
        </CardContent>
      </Card>
    </div>
  );
}



