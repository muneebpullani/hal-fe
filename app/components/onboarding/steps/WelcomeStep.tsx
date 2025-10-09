import { Button } from '../../ui/button';
import { Card } from '../../ui/card';
import { 
  Monitor, 
  Smartphone, 
  MessageCircle, 
  Users 
} from 'lucide-react';

interface WelcomeStepProps {
  onNext: () => void;
  onSkip: () => void;
}

export function WelcomeStep({ onNext, onSkip }: WelcomeStepProps) {
  const features = [
    {
      icon: Monitor,
      title: 'Smart AI Agents',
      description: 'Build intelligent assistants for your business.',
    },
    {
      icon: Smartphone,
      title: 'Multi-Channel',
      description: 'Deploy on WhatsApp, web, and social media.',
    },
    {
      icon: MessageCircle,
      title: 'Real-time Chat',
      description: 'Engage customers instantly.',
    },
    {
      icon: Users,
      title: 'Team Collaboration',
      description: 'Work together with human handoffs.',
    },
  ];

  return (
    <div className="text-center">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Welcome to AI Agent Builder
        </h2>
        <p className="text-lg text-gray-600">
          In the next 2 minutes, we'll help you set up your first AI agent on WhatsApp or web chat.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        {features.map((feature, index) => (
          <Card key={index} className="p-6 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <feature.icon className="w-6 h-6 text-gray-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
            <p className="text-sm text-gray-600">{feature.description}</p>
          </Card>
        ))}
      </div>

      <div className="flex justify-center space-x-4">
        <Button 
          variant="outline" 
          onClick={onSkip}
          className="px-6 py-2"
        >
          Skip Wizard
        </Button>
        <Button 
          onClick={onNext}
          className="px-6 py-2 bg-gray-900 hover:bg-gray-800"
        >
          Get Started
        </Button>
      </div>
    </div>
  );
}
