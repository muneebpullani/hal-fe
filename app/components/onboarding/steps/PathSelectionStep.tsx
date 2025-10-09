import { useState, useEffect } from 'react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { 
  Bot, 
  Users, 
  Compass, 
  CheckCircle, 
  ArrowRight,
  Circle,
  Clock,
  Star
} from 'lucide-react';
import type { OnboardingPath } from '../../../types/onboarding';

interface PathSelectionStepProps {
  availablePaths: OnboardingPath[];
  selectedPathId: string | null;
  onPathSelect: (pathId: string) => void;
  onNext: () => void;
}

export function PathSelectionStep({ 
  availablePaths, 
  selectedPathId, 
  onPathSelect, 
  onNext
}: PathSelectionStepProps) {
  const [isSelecting, setIsSelecting] = useState(false);
  const [localSelectedPath, setLocalSelectedPath] = useState<string | null>(selectedPathId);

  // Sync local state with prop changes
  useEffect(() => {
    setLocalSelectedPath(selectedPathId);
  }, [selectedPathId]);

  const pathConfigs = {
    agent_builder: {
      icon: Bot,
      color: 'bg-gradient-to-br from-blue-50 to-indigo-100',
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-100',
      badge: 'Most Popular',
      badgeColor: 'bg-blue-600 text-white',
      features: [
        'Create AI assistant immediately',
        'Connect to WhatsApp or web chat',
        'Test with real messages',
        'Ready to use in minutes'
      ],
      timeEstimate: '5-10 minutes',
      difficulty: 'Beginner',
      gradient: 'from-blue-500 to-indigo-600'
    },
    team_setup: {
      icon: Users,
      color: 'bg-gradient-to-br from-emerald-50 to-green-100',
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-100',
      badge: 'Collaborative',
      badgeColor: 'bg-emerald-600 text-white',
      features: [
        'Invite team members first',
        'Set up roles and permissions',
        'Collaborate on agent creation',
        'Built for teamwork'
      ],
      timeEstimate: '10-15 minutes',
      difficulty: 'Intermediate',
      gradient: 'from-emerald-500 to-green-600'
    },
    explorer: {
      icon: Compass,
      color: 'bg-gradient-to-br from-purple-50 to-violet-100',
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-100',
      badge: 'Learn First',
      badgeColor: 'bg-purple-600 text-white',
      features: [
        'Discover all platform features',
        'Interactive platform tour',
        'Learn best practices',
        'No pressure to create'
      ],
      timeEstimate: '15-20 minutes',
      difficulty: 'Beginner',
      gradient: 'from-purple-500 to-violet-600'
    }
  };

  const handlePathSelect = (pathId: string) => {
    console.log('🎯 handlePathSelect called with pathId:', pathId);
    
    // Find and log the specific selected path details
    const selectedPath = availablePaths.find(path => path.id === pathId);
    console.log('🔍 Selected path details:', selectedPath);
    
    // Update local state immediately for instant feedback (no API call)
    setLocalSelectedPath(pathId);
  };

  const handleContinue = async () => {
    console.log('🚀 Continue button clicked!');
    console.log('localSelectedPath:', localSelectedPath);
    console.log('selectedPathId:', selectedPathId);
    
    if (!localSelectedPath) {
      console.log('❌ No path selected');
      return;
    }
    
    // Debug: Log the selected path details
    const selectedPath = availablePaths.find(path => path.id === localSelectedPath);
    console.log('🔍 Selected path details:', selectedPath);
    console.log('📤 Payload for API call:', { path_id: localSelectedPath });
    
    setIsSelecting(true);
    try {
      console.log('🔄 Calling onPathSelect API...');
      await onPathSelect(localSelectedPath);
      console.log('✅ Path selection API call successful');
      
      // Wait a bit for the state to update, then proceed
      setTimeout(() => {
        console.log('➡️ Proceeding to next step...');
        onNext();
      }, 500);
    } catch (error) {
      console.error('❌ Failed to select path:', error);
      // Revert local state if API call fails
      setLocalSelectedPath(selectedPathId);
    } finally {
      setIsSelecting(false);
    }
  };

  const selectedPath = availablePaths.find(path => path.id === selectedPathId);
  const config = selectedPath ? pathConfigs[selectedPath.id as keyof typeof pathConfigs] : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto max-w-6xl px-6 py-8">
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold text-foreground">Choose Your Path</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Select how you'd like to get started with your AI agent platform
            </p>
          </div>

          {/* Path Selection */}
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
            {availablePaths.map((path) => {
              const pathConfig = pathConfigs[path.id as keyof typeof pathConfigs];
              const Icon = pathConfig.icon;
              const isSelected = localSelectedPath === path.id;
              const isDefault = path.is_default;

              return (
                <Card 
                  key={path.id}
                  className={`group cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-102 h-full relative overflow-hidden ${
                    isSelected 
                      ? 'ring-2 ring-primary shadow-lg scale-102 border-primary/30' 
                      : 'hover:shadow-md hover:border-primary/20 border-border'
                  }`}
                  onClick={() => handlePathSelect(path.id)}
                >
                  {/* Selection Indicator */}
                  <div className="absolute top-4 right-4 z-10">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      isSelected 
                        ? 'border-primary bg-primary' 
                        : 'border-muted-foreground group-hover:border-primary/50'
                    }`}>
                      {isSelected && (
                        <CheckCircle className="w-3 h-3 text-white" />
                      )}
                    </div>
                  </div>

                  {/* Gradient Background */}
                  <div className={`absolute inset-0 opacity-5 transition-opacity duration-300 ${
                    isSelected ? 'opacity-10' : 'group-hover:opacity-8'
                  } bg-gradient-to-br ${pathConfig.gradient}`} />

                  <CardHeader className="relative pb-4 pt-6">
                    {/* Badges */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {isDefault && (
                        <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800 border-yellow-200">
                          <Star className="w-3 h-3 mr-1" />
                          Recommended
                        </Badge>
                      )}
                      <Badge className={`text-xs ${pathConfig.badgeColor}`}>
                        {pathConfig.badge}
                      </Badge>
                    </div>
                    
                    {/* Icon */}
                    <div className="flex justify-center mb-4">
                      <div className={`w-16 h-16 ${pathConfig.iconBg} rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-105`}>
                        <Icon className={`w-8 h-8 ${pathConfig.iconColor}`} />
                      </div>
                    </div>
                    
                    {/* Title and Description */}
                    <div className="text-center space-y-2">
                      <CardTitle className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                        {path.name}
                      </CardTitle>
                      <CardDescription className="text-sm text-muted-foreground">
                        {path.description}
                      </CardDescription>
                    </div>
                  </CardHeader>

                  <CardContent className="relative space-y-4 pb-6">
                    {/* Features List */}
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-foreground">What you'll get:</h4>
                      <ul className="space-y-1.5">
                        {pathConfig.features.map((feature, index) => (
                          <li key={index} className="flex items-start text-xs text-muted-foreground">
                            <CheckCircle className="w-3 h-3 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Meta Information */}
                    <div className="flex items-center justify-between pt-3 border-t border-border/50">
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Clock className="w-3 h-3 mr-1" />
                        {pathConfig.timeEstimate}
                      </div>
                      <Badge variant="outline" className="text-xs px-2 py-0.5">
                        {pathConfig.difficulty}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex justify-center items-center pt-6">
            <Button 
              onClick={handleContinue}
              disabled={!localSelectedPath || isSelecting}
              className={`px-12 py-3 text-lg font-semibold transition-all duration-300 ${
                localSelectedPath 
                  ? 'bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl transform hover:scale-105' 
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              }`}
              size="lg"
            >
              {isSelecting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Selecting Path...
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
