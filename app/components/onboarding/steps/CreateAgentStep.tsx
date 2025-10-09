import { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { Card } from '../../ui/card';
import { 
  Headphones, 
  ShoppingCart, 
  HelpCircle, 
  Bot 
} from 'lucide-react';

interface CreateAgentStepProps {
  onNext: (data: AgentData) => void;
  onSkip: () => void;
}

interface AgentData {
  name: string;
  purpose: string;
  template: string;
}

export function CreateAgentStep({ onNext, onSkip }: CreateAgentStepProps) {
  const [formData, setFormData] = useState<AgentData>({
    name: '',
    purpose: '',
    template: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.purpose && formData.template) {
      onNext(formData);
    }
  };

  const templates = [
    {
      id: 'support',
      title: 'Support Agent',
      description: 'Help customers with questions and issues',
      icon: Headphones,
    },
    {
      id: 'sales',
      title: 'Sales Agent',
      description: 'Generate leads and qualify prospects',
      icon: ShoppingCart,
    },
    {
      id: 'faq',
      title: 'FAQ Bot',
      description: 'Answer frequently asked questions',
      icon: HelpCircle,
    },
  ];

  return (
    <div>
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-4">
          <Bot className="w-5 h-5 text-gray-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Create Your First Agent</h2>
          <p className="text-gray-600">
            Configure your AI agent with the right model, personality, and capabilities. Don't worry - you can change these settings anytime.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Choose a Template</h3>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {templates.map((template) => (
              <Card 
                key={template.id}
                className={`p-4 cursor-pointer transition-colors ${
                  formData.template === template.id 
                    ? 'ring-2 ring-gray-900 bg-gray-50' 
                    : 'hover:bg-gray-50'
                }`}
                onClick={() => setFormData({ ...formData, template: template.id })}
              >
                <div className="text-center">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <template.icon className="w-6 h-6 text-gray-600" />
                  </div>
                  <h4 className="font-medium text-gray-900 mb-1">{template.title}</h4>
                  <p className="text-sm text-gray-600">{template.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <Label htmlFor="agentName" className="text-sm font-medium text-gray-700">
            Agent Name *
          </Label>
          <Input
            id="agentName"
            type="text"
            placeholder="e.g., Hal Assistant"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="mt-1"
            required
          />
        </div>

        <div>
          <Label htmlFor="agentPurpose" className="text-sm font-medium text-gray-700">
            Agent Purpose *
          </Label>
          <Textarea
            id="agentPurpose"
            placeholder="Describe what your agent does and how it helps customers..."
            value={formData.purpose}
            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
            className="mt-1"
            rows={4}
            required
          />
        </div>

        <div className="flex justify-end space-x-4 pt-6">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onSkip}
          >
            Skip for Now
          </Button>
          <Button 
            type="submit"
            disabled={!formData.name || !formData.purpose || !formData.template}
            className="bg-gray-900 hover:bg-gray-800"
          >
            Create Agent
          </Button>
        </div>
      </form>
    </div>
  );
}
