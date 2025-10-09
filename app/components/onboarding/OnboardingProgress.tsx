import { ONBOARDING_STEP_CONFIGS, type OnboardingStepKey } from '../../types/onboarding';

interface OnboardingProgressProps {
  currentStep: OnboardingStepKey;
  completedSteps: string[];
  totalSteps: number;
  completedCount: number;
  showJourneyMap?: boolean;
}

export function OnboardingProgress({ 
  currentStep, 
  completedSteps, 
  totalSteps, 
  completedCount,
  showJourneyMap = true
}: OnboardingProgressProps) {
  const currentStepIndex = ONBOARDING_STEP_CONFIGS.findIndex(step => step.key === currentStep);
  const progressPercentage = (completedCount / totalSteps) * 100;

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Setup Your AI Agent Platform</h1>
        <div className="text-sm text-muted-foreground">
          Step {currentStepIndex + 1} of {totalSteps}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
          <span>{completedCount} of {totalSteps} steps completed</span>
        </div>
        <div className="w-full bg-secondary rounded-full h-2">
          <div 
            className="bg-primary h-2 rounded-full transition-all duration-300"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Step Navigation - only show after path selection */}
      {showJourneyMap && (
        <div className="flex space-x-1 mb-8">
          {ONBOARDING_STEP_CONFIGS.map((step, index) => {
            const isCompleted = completedSteps.includes(step.key);
            const isCurrent = step.key === currentStep;
            const isPast = index < currentStepIndex;
            
            return (
              <button
                key={step.key}
                className={`
                  px-4 py-2 text-sm font-medium rounded-lg transition-colors
                  ${isCurrent 
                    ? 'bg-primary text-primary-foreground' 
                    : isCompleted || isPast
                      ? 'bg-secondary text-secondary-foreground hover:bg-accent'
                      : 'bg-container text-muted-foreground border border-container'
                  }
                `}
              >
                {step.title}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
