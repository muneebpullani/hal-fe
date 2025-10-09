import type { ReactNode } from 'react';
import { OnboardingProgress } from './OnboardingProgress';
import { type OnboardingStepKey } from '../../types/onboarding';

interface OnboardingStepLayoutProps {
  currentStep: OnboardingStepKey;
  completedSteps: string[];
  totalSteps: number;
  completedCount: number;
  showJourneyMap?: boolean;
  children: ReactNode;
}

export function OnboardingStepLayout({ 
  currentStep, 
  completedSteps, 
  totalSteps, 
  completedCount,
  showJourneyMap = true,
  children 
}: OnboardingStepLayoutProps) {
  return (
    <div className="container mx-auto max-w-4xl px-6 py-8">
      {/* Progress Indicator */}
      <div className="mb-8">
        <OnboardingProgress 
          currentStep={currentStep}
          completedSteps={completedSteps}
          totalSteps={totalSteps}
          completedCount={completedCount}
          showJourneyMap={showJourneyMap}
        />
      </div>
      
      {/* Step Content */}
      <div className="space-y-6">
        {children}
      </div>
    </div>
  );
}
