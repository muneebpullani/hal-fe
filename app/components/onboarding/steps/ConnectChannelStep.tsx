import { useState } from 'react';
import { Button } from '../../ui/button';
import { Card } from '../../ui/card';
import { 
  MessageCircle, 
  Globe, 
  Instagram, 
  Facebook 
} from 'lucide-react';

interface ConnectChannelStepProps {
  onNext: (data: ChannelData) => void;
  onSkip: () => void;
}

interface ChannelData {
  selectedChannel: string;
}

export function ConnectChannelStep({ onNext, onSkip }: ConnectChannelStepProps) {
  const [selectedChannel, setSelectedChannel] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedChannel) {
      onNext({ selectedChannel });
    }
  };

  const channels = [
    {
      id: 'whatsapp',
      name: 'WhatsApp',
      description: 'Connect via WhatsApp Business API',
      requirement: 'API Setup Required',
      status: 'available',
      icon: MessageCircle,
    },
    {
      id: 'web',
      name: 'Web Chat',
      description: 'Embed chat widget on your website',
      requirement: 'Copy & Paste Script',
      status: 'ready',
      icon: Globe,
    },
    {
      id: 'instagram',
      name: 'Instagram',
      description: 'Respond to Instagram messages',
      requirement: 'OAuth Required',
      status: 'coming-soon',
      icon: Instagram,
    },
    {
      id: 'facebook',
      name: 'Facebook',
      description: 'Handle Facebook Messenger',
      requirement: 'OAuth Required',
      status: 'coming-soon',
      icon: Facebook,
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return <span className="px-2 py-1 text-xs font-medium bg-primary text-primary-foreground rounded-full">Available</span>;
      case 'ready':
        return <span className="px-2 py-1 text-xs font-medium bg-primary text-primary-foreground rounded-full">Ready</span>;
      case 'coming-soon':
        return <span className="px-2 py-1 text-xs font-medium bg-muted text-muted-foreground rounded-full">Coming Soon</span>;
      default:
        return null;
    }
  };

  return (
    <div>
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center mr-4">
          <MessageCircle className="w-5 h-5 text-muted-foreground" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground">Connect a Channel</h2>
          <p className="text-muted-foreground">
            Choose where to deploy your agent. You can add more channels later.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          {channels.map((channel) => (
            <Card 
              key={channel.id}
              className={`p-6 cursor-pointer transition-colors ${
                selectedChannel === channel.id 
                  ? 'ring-2 ring-primary bg-accent' 
                  : 'hover:bg-accent'
              } ${channel.status === 'coming-soon' ? 'opacity-60 cursor-not-allowed' : ''}`}
              onClick={() => channel.status !== 'coming-soon' && setSelectedChannel(channel.id)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                  <channel.icon className="w-6 h-6 text-muted-foreground" />
                </div>
                {getStatusBadge(channel.status)}
              </div>
              <h3 className="font-semibold text-foreground mb-2">{channel.name}</h3>
              <p className="text-sm text-muted-foreground mb-2">{channel.description}</p>
              <p className="text-xs text-muted-foreground">{channel.requirement}</p>
            </Card>
          ))}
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
            disabled={!selectedChannel}
            className="bg-primary hover:bg-primary/90"
          >
            Connect Channel
          </Button>
        </div>
      </form>
    </div>
  );
}
