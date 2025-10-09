import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useOnboardingFlow, useAvailablePaths, useSelectPath, useCompleteStep, useSkipStep } from '../../hooks/api/useOnboarding';
import { OnboardingStepLayout } from './OnboardingStepLayout';
import { OnboardingProgress } from './OnboardingProgress';
import { PathSelectionStep } from './steps/PathSelectionStep';
import { CompanySetupStep } from './steps/CompanySetupStep';
import { CreateAgentStep } from './steps/CreateAgentStep';
import { ConnectChannelStep } from './steps/ConnectChannelStep';
import { TestMessageStep } from './steps/TestMessageStep';
import { InviteMembersStep } from './steps/InviteMembersStep';
import { LoadingSpinner } from '../LoadingSpinner';
import { ONBOARDING_STEP_CONFIGS, ONBOARDING_STEPS } from '../../types/onboarding';
import { Alert, AlertDescription } from '../ui/alert';
import { AlertCircle } from 'lucide-react';
import { handleOnboardingError, getOnboardingErrorMessage } from '../../lib/utils/onboarding-errors';

interface OnboardingFlowContainerProps {
  children?: React.ReactNode;
}

export function OnboardingFlowContainer({ children }: OnboardingFlowContainerProps) {
  const navigate = useNavigate();
  const [isInitialized, setIsInitialized] = useState(false);

  // API hooks
  const { data: flow, isLoading: flowLoading, error: flowError } = useOnboardingFlow();
  const { data: pathsData, isLoading: pathsLoading } = useAvailablePaths();
  const selectPathMutation = useSelectPath();
  const completeStepMutation = useCompleteStep();
  const skipStepMutation = useSkipStep();

  const availablePaths = pathsData?.paths || [];
  const currentStep = flow?.current_step;
  const chosenPath = flow?.chosen_path;
  const completedSteps = flow?.completed_steps || [];
  const skippedSteps = flow?.skipped_steps || [];

  // Debug logging
  useEffect(() => {
    if (flow) {
      console.log('🔄 OnboardingFlowContainer: Flow state updated:', {
        currentStep,
        chosenPath,
        completedSteps,
        skippedSteps,
        steps: flow.steps?.map(s => ({ key: s.key, status: s.status }))
      });
    }
  }, [flow, currentStep, chosenPath, completedSteps, skippedSteps]);

  // Initialize onboarding if needed
  useEffect(() => {
    if (flow && !isInitialized) {
      setIsInitialized(true);
    }
  }, [flow, isInitialized]);

  // Handle path selection
  const handlePathSelect = async (pathId: string) => {
    console.log('🎯 OnboardingFlowContainer handlePathSelect called with:', pathId);
    console.log('selectPathMutation:', selectPathMutation);
    try {
      console.log('🔄 Calling selectPathMutation.mutateAsync...');
      const result = await selectPathMutation.mutateAsync({ path_id: pathId });
      console.log('✅ Path selection mutation successful:', result);
    } catch (error) {
      console.error('❌ Path selection mutation failed:', error);
      const onboardingError = handleOnboardingError(error);
      console.error('Failed to select path:', getOnboardingErrorMessage(onboardingError));
    }
  };

  // Handle step completion
  const handleStepComplete = async (stepData: Record<string, any>) => {
    if (!currentStep) {
      console.warn('No current step to complete');
      return;
    }
    
    try {
      await completeStepMutation.mutateAsync({
        step_key: currentStep,
        step_data: stepData
      });
      
      // After completing a step, navigate to the next step
      navigateToNextStep();
    } catch (error) {
      const onboardingError = handleOnboardingError(error);
      console.error('Failed to complete step:', getOnboardingErrorMessage(onboardingError));
      // You could add a toast notification here
    }
  };

  // Handle step skip
  const handleStepSkip = async (reason?: string) => {
    if (!currentStep) {
      console.warn('No current step to skip');
      return;
    }
    
    try {
      await skipStepMutation.mutateAsync({
        step_key: currentStep,
        reason_code: 'user_preference',
        reason_text: reason
      });
    } catch (error) {
      const onboardingError = handleOnboardingError(error);
      console.error('Failed to skip step:', getOnboardingErrorMessage(onboardingError));
      // You could add a toast notification here
    }
  };

  // Navigate to next step
  const navigateToNextStep = (nextStep?: string) => {
    if (nextStep) {
      // If a specific next step is provided, navigate to it
      const stepConfig = ONBOARDING_STEP_CONFIGS.find(config => config.key === nextStep);
      if (stepConfig) {
        navigate(stepConfig.route);
      }
      return;
    }

    // Determine next step based on current step and selected path
    if (!currentStep || !chosenPath) {
      console.warn('Cannot determine next step: missing currentStep or chosenPath');
      return;
    }

    // Get the steps for the selected path
    const pathSteps = getPathSteps(chosenPath);
    const currentStepIndex = pathSteps.findIndex(step => step.key === currentStep);
    
    if (currentStepIndex === -1) {
      console.warn(`Current step ${currentStep} not found in path ${chosenPath}`);
      return;
    }

    // Get the next step in the path
    const nextStepConfig = pathSteps[currentStepIndex + 1];
    if (nextStepConfig) {
      console.log(`🔄 Navigating to next step: ${nextStepConfig.key} (${nextStepConfig.route})`);
      navigate(nextStepConfig.route);
    } else {
      console.log('🎉 No more steps in path, onboarding complete!');
      // Navigate to dashboard when onboarding is complete
      navigate('/dashboard');
    }
  };

  // Get current step configuration
  const getCurrentStepConfig = () => {
    if (!currentStep) {
      console.warn('No current step available');
      return null;
    }
    const config = ONBOARDING_STEP_CONFIGS.find(config => config.key === currentStep);
    if (!config) {
      console.warn(`No configuration found for step: ${currentStep}`);
    }
    return config;
  };

  // Get path-specific steps
  const getPathSteps = (pathId: string) => {
    return ONBOARDING_STEP_CONFIGS.filter(config => 
      config.paths?.includes(pathId)
    );
  };

  // Calculate progress
  const calculateProgress = () => {
    if (!chosenPath) return { totalSteps: 0, completedCount: 0 };
    
    const pathSteps = getPathSteps(chosenPath);
    const completedPathSteps = pathSteps.filter(step => 
      completedSteps.includes(step.key)
    );
    
    return {
      totalSteps: pathSteps.length,
      completedCount: completedPathSteps.length
    };
  };

  // Loading state
  if (flowLoading || pathsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center space-y-4">
            <LoadingSpinner size="lg" />
            <p className="text-muted-foreground">Loading onboarding...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (flowError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="max-w-md w-full">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Failed to load onboarding data. Please try refreshing the page.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </div>
    );
  }

  // No flow data
  if (!flow) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center space-y-4">
            <LoadingSpinner size="lg" />
            <p className="text-muted-foreground">Initializing onboarding...</p>
            {flowError && (
              <p className="text-sm text-destructive">
                Error: {getOnboardingErrorMessage(handleOnboardingError(flowError))}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  const currentStepConfig = getCurrentStepConfig();
  const progress = calculateProgress();

  // Render steps before path selection without journey map
  if (currentStep === ONBOARDING_STEPS.COMPANY_PROFILE || currentStep === ONBOARDING_STEPS.SELECT_PATH) {
    const isPathSelection = currentStep === ONBOARDING_STEPS.SELECT_PATH;
    
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-6 py-12">
          {isPathSelection ? (
            <PathSelectionStep
              availablePaths={availablePaths}
              selectedPathId={chosenPath}
              onPathSelect={handlePathSelect}
              onNext={() => handleStepComplete({})}
            />
          ) : (
            <CompanySetupStep
              onSuccess={(tenantId) => {
                console.log('✅ Tenant created successfully:', tenantId);
                // The user state will be updated automatically via React Query
                // Navigate to next step
                navigate('/onboarding/path-selection');
              }}
            />
          )}
        </div>
      </div>
    );
  }

  // Render other steps
  const renderStepComponent = () => {
    if (!currentStep) {
      return (
        <div className="text-center space-y-4">
          <h2 className="text-xl font-semibold">No Current Step</h2>
          <p className="text-muted-foreground">
            No step is currently active. Please contact support.
          </p>
        </div>
      );
    }

    switch (currentStep) {
      case ONBOARDING_STEPS.CREATE_FIRST_AGENT:
      case ONBOARDING_STEPS.CREATE_FIRST_AGENT_LATER:
        return (
          <CreateAgentStep
            onNext={handleStepComplete}
            onSkip={() => handleStepSkip('User skipped agent creation')}
          />
        );
      
      case ONBOARDING_STEPS.CONNECT_CHANNEL:
        return (
          <ConnectChannelStep
            onNext={handleStepComplete}
            onSkip={() => handleStepSkip('User skipped channel connection')}
          />
        );
      
      case ONBOARDING_STEPS.FIRST_TEST_MESSAGE:
        return (
          <TestMessageStep
            onNext={() => handleStepComplete({})}
            onSkip={() => handleStepSkip('User skipped testing')}
          />
        );
      
      case ONBOARDING_STEPS.INVITE_MEMBERS:
        return (
          <InviteMembersStep
            onNext={() => handleStepComplete({})}
            onSkip={() => handleStepSkip('User skipped team invitations')}
          />
        );
      
      default:
        return (
          <div className="text-center space-y-4">
            <h2 className="text-xl font-semibold">Step Not Found</h2>
            <p className="text-muted-foreground">
              The current step "{currentStep}" is not implemented yet.
            </p>
          </div>
        );
    }
  };

  if (!currentStepConfig) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center space-y-4">
            <h2 className="text-xl font-semibold">Invalid Step</h2>
            <p className="text-muted-foreground">
              The current step is not valid. Please contact support.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Determine if we should show the journey map (only after path selection)
  const shouldShowJourneyMap = chosenPath && currentStep !== ONBOARDING_STEPS.COMPANY_PROFILE && currentStep !== ONBOARDING_STEPS.SELECT_PATH;

  return (
    <OnboardingStepLayout
      currentStep={currentStepConfig.key}
      completedSteps={completedSteps}
      totalSteps={progress.totalSteps}
      completedCount={progress.completedCount}
      showJourneyMap={shouldShowJourneyMap}
    >
      {renderStepComponent()}
    </OnboardingStepLayout>
  );
}
