import { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Card } from '../../ui/card';
import { Bot, Send, Play } from 'lucide-react';

interface TestMessageStepProps {
  onNext: () => void;
  onSkip: () => void;
}

export function TestMessageStep({ onNext, onSkip }: TestMessageStepProps) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Array<{ id: string; text: string; sender: 'user' | 'agent' }>>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      text: message,
      sender: 'user' as const,
    };

    setMessages(prev => [...prev, userMessage]);
    setMessage('');
    setIsLoading(true);

    // Simulate agent response
    setTimeout(() => {
      const agentMessage = {
        id: (Date.now() + 1).toString(),
        text: "Hello! I'm your AI agent. I'm here to help you with any questions you might have. How can I assist you today?",
        sender: 'agent' as const,
      };
      setMessages(prev => [...prev, agentMessage]);
      setIsLoading(false);
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div>
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-4">
          <Bot className="w-5 h-5 text-gray-600" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Test Your Agent</h2>
          <p className="text-gray-600">
            Send a test message to see your agent in action. This is your 'aha' moment!
          </p>
        </div>
      </div>

      <Card className="p-6">
        <div className="flex space-x-4 mb-6">
          <button className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium">
            Agent Simulator
          </button>
          <button className="px-4 py-2 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-100">
            Live Test
          </button>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 mb-6 min-h-[300px]">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Bot className="w-16 h-16 text-gray-300 mb-4" />
              <p className="text-gray-500">Send a message to start testing your agent</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg ${
                      msg.sender === 'user'
                        ? 'bg-gray-900 text-white'
                        : 'bg-white text-gray-900 border border-gray-200'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-900 border border-gray-200 px-4 py-2 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex space-x-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a test message..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!message.trim() || isLoading}
            className="px-4 py-2 bg-gray-900 hover:bg-gray-800"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </Card>

      <div className="flex justify-end space-x-4 mt-6">
        <Button 
          variant="outline" 
          onClick={onSkip}
        >
          Skip Testing
        </Button>
        <Button 
          onClick={onNext}
          className="bg-gray-900 hover:bg-gray-800"
        >
          Send a Message First
        </Button>
      </div>
    </div>
  );
}
