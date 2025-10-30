import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ONBOARDING_ENDPOINTS } from '../../lib/api/endpoints/onboarding';
import type { 
  OnboardingFlowState,
  OnboardingPath,
  SelectPathRequest,
  SelectPathResponse,
  CompleteStepRequest,
  CompleteStepResponse,
  SkipStepRequest,
  SkipStepResponse,
  InitializeOnboardingRequest,
  InitializeOnboardingResponse,
  UserJourneyState
} from '../../types/onboarding';

// Force TypeScript recompilation

export const onboardingKeys = {
  all: ['onboarding'] as const,
  flow: () => [...onboardingKeys.all, 'flow'] as const,
  paths: () => [...onboardingKeys.all, 'paths'] as const,
};

// Get available onboarding paths from user journey
export function useAvailablePaths(enabled: boolean = true) {
  return useQuery({
    queryKey: onboardingKeys.paths(),
    queryFn: async (): Promise<{ paths: OnboardingPath[] }> => {
      const axios = (await import('axios')).default;
      const token = localStorage.getItem('auth_token');
      
      // Use the comprehensive user journey state endpoint
      const response = await axios.get('/user-journey/state', {
        baseURL: import.meta.env.VITE_API_BASE_URL || '',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json',
        },
      });
      
      const journeyState: UserJourneyState = response.data;
      
      // Return the available paths based on user journey state
      const paths: OnboardingPath[] = [
        {
          id: 'agent_builder',
          name: 'Set up your first agent now',
          description: 'Create and customize your AI assistant',
          is_default: true,
          steps: ['company_profile', 'create_first_agent', 'connect_channel', 'first_test_message'],
          success_criteria: {
            agent_created: true,
            channel_connected: true,
            test_message_sent: true
          }
        },
        {
          id: 'explorer',
          name: 'Explore the platform',
          description: 'Discover all features and capabilities',
          is_default: false,
          steps: ['company_profile', 'select_path', 'explore_platform'],
          success_criteria: {
            platform_tour_completed: true
          }
        }
      ];
      
      return { paths };
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Get current onboarding flow state from user journey
export function useOnboardingFlow(enabled: boolean = true) {
  return useQuery({
    queryKey: onboardingKeys.flow(),
    queryFn: async (): Promise<OnboardingFlowState> => {
      const axios = (await import('axios')).default;
      const token = localStorage.getItem('auth_token');
      
      try {
        // Try the comprehensive user journey state endpoint first
        const response = await axios.get('/user-journey/state', {
          baseURL: import.meta.env.VITE_API_BASE_URL || '',
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json',
          },
        });
        
        const journeyState: UserJourneyState = response.data;
        
        // Debug logging to see what we're getting
        console.log('🔍 User journey state response:', journeyState);
        
        // Convert UserJourneyState to OnboardingFlowState format
        const onboardingData = journeyState.tenant_onboarding;
        const journeyInfo = journeyState.journey_info;
        
        // Check if we have onboarding data
        if (!onboardingData && journeyState.onboarding_step) {
          // If user has onboarding_step but no tenant_onboarding data, create minimal onboarding state
          return {
            tenant_id: journeyState.current_tenant?.tenant_id || 'pending',
            flow_id: 'tenant_onboarding_v2',
            chosen_path: journeyInfo?.onboarding_progress?.chosen_path || 'agent_builder',
            available_paths: [
              {
                id: 'agent_builder',
                name: 'Set up your first agent now',
                description: 'Create and customize your AI assistant',
                is_default: true,
                steps: ['company_profile', 'create_first_agent', 'connect_channel', 'first_test_message'],
                success_criteria: {
                  agent_created: true,
                  channel_connected: true,
                  test_message_sent: true
                }
              },
              {
                id: 'explorer',
                name: 'Explore the platform',
                description: 'Discover all features and capabilities',
                is_default: false,
                steps: ['company_profile', 'select_path', 'explore_platform'],
                success_criteria: {
                  platform_tour_completed: true
                }
              }
            ],
            // Use onboarding_step from user state
            current_step: journeyState.onboarding_step,
            steps: [
              {
                key: 'company_profile',
                required: true,
                status: journeyState.onboarding_step === 'company_profile' ? 'ACTIVE' : 
                        journeyState.onboarding_step === 'select_path' ? 'COMPLETED' : 'PENDING',
                updated_at: journeyState.onboarding_step === 'select_path' ? Date.now() : null,
                completed_by: journeyState.onboarding_step === 'select_path' ? journeyState.user_id : null,
                step_data: {}
              },
              {
                key: 'select_path',
                required: true,
                status: journeyState.onboarding_step === 'select_path' ? 'ACTIVE' : 
                        journeyState.onboarding_step === 'create_first_agent' ? 'COMPLETED' : 'PENDING',
                updated_at: journeyState.onboarding_step === 'create_first_agent' ? Date.now() : null,
                completed_by: journeyState.onboarding_step === 'create_first_agent' ? journeyState.user_id : null,
                step_data: {}
              }
            ],
            completed_steps: journeyState.onboarding_step === 'select_path' ? ['company_profile'] : 
                            journeyState.onboarding_step === 'create_first_agent' ? ['company_profile', 'select_path'] : [],
            skipped_steps: [],
            auto_skipped_steps: [],
            overall_progress: {
              required_total: 2,
              required_completed: journeyState.onboarding_step === 'select_path' ? 1 : 
                                 journeyState.onboarding_step === 'create_first_agent' ? 2 : 0,
              score: journeyState.onboarding_step === 'select_path' ? 0.5 : 
                     journeyState.onboarding_step === 'create_first_agent' ? 1.0 : 0,
              completed_at: null
            },
            path_progress: {
              path_id: journeyInfo?.onboarding_progress?.chosen_path || 'agent_builder',
              total_steps: 2,
              completed_steps: journeyState.onboarding_step === 'select_path' ? 1 : 
                              journeyState.onboarding_step === 'create_first_agent' ? 2 : 0,
              active_step: journeyState.onboarding_step,
              completion_percentage: journeyState.onboarding_step === 'select_path' ? 50 : 
                                     journeyState.onboarding_step === 'create_first_agent' ? 100 : 0,
              estimated_remaining_time: journeyState.onboarding_step === 'select_path' ? 5 : 
                                        journeyState.onboarding_step === 'create_first_agent' ? 0 : 10
            },
            state: journeyState.status === 'HAS_TENANTS' ? 'COMPLETED' : 'ACTIVE',
            started_at: journeyInfo?.user_created_at || Date.now(),
            updated_at: Date.now(),
            completed_at: journeyState.status === 'HAS_TENANTS' ? Date.now() : null,
            user_context: {
              goal: journeyInfo?.onboarding_progress?.chosen_path || 'build_agent',
              team_size: journeyInfo?.is_multi_tenant ? 'team' : 'solo'
            },
            session_data: {}
          };
        }
        
        if (!onboardingData) {
          // If user needs a tenant, they should go through company creation first
          if (journeyState.status === 'needs_tenant') {
            // Return a minimal onboarding state for company creation
            return {
              tenant_id: 'pending',
              flow_id: 'company_creation',
              chosen_path: null,
              available_paths: [
                {
                  id: 'agent_builder',
                  name: 'Set up your first agent now',
                  description: 'Create and customize your AI assistant',
                  is_default: true,
                  steps: ['company_profile', 'create_first_agent', 'connect_channel', 'first_test_message'],
                  success_criteria: {
                    agent_created: true,
                    channel_connected: true,
                    test_message_sent: true
                  }
                },
                {
                  id: 'explorer',
                  name: 'Explore the platform',
                  description: 'Discover all features and capabilities',
                  is_default: false,
                  steps: ['company_profile', 'select_path', 'explore_platform'],
                  success_criteria: {
                    platform_tour_completed: true
                  }
                }
              ],
              current_step: 'company_profile',
              steps: [
                {
                  key: 'company_profile',
                  required: true,
                  status: 'ACTIVE',
                  updated_at: null,
                  completed_by: null,
                  step_data: {}
                },
                {
                  key: 'create_first_agent',
                  required: true,
                  status: 'PENDING',
                  updated_at: null,
                  completed_by: null,
                  step_data: {}
                }
              ],
              completed_steps: [],
              skipped_steps: [],
              auto_skipped_steps: [],
              overall_progress: {
                required_total: 2,
                required_completed: 0,
                score: 0,
                completed_at: null
              },
              path_progress: {
                path_id: 'agent_builder',
                total_steps: 2,
                completed_steps: 0,
                active_step: 'company_profile',
                completion_percentage: 0,
                estimated_remaining_time: 10
              },
              state: 'ACTIVE',
              started_at: Date.now(),
              updated_at: Date.now(),
              completed_at: null,
              user_context: {
                goal: 'build_agent',
                team_size: 'solo'
              },
              session_data: {}
            };
          }
          throw new Error('No onboarding data available');
        }
        
        // Convert journey state to onboarding flow state
        return {
          tenant_id: journeyState.current_tenant?.tenant_id || 'pending',
          flow_id: 'tenant_onboarding_v2',
          chosen_path: journeyInfo?.onboarding_progress?.chosen_path || 'agent_builder',
          available_paths: [
            {
              id: 'agent_builder',
              name: 'Set up your first agent now',
              description: 'Create and customize your AI assistant',
              is_default: true,
              steps: ['company_profile', 'create_first_agent', 'connect_channel', 'first_test_message'],
              success_criteria: {
                agent_created: true,
                channel_connected: true,
                test_message_sent: true
              }
            },
            {
              id: 'explorer',
              name: 'Explore the platform',
              description: 'Discover all features and capabilities',
              is_default: false,
              steps: ['company_profile', 'select_path', 'explore_platform'],
              success_criteria: {
                platform_tour_completed: true
              }
            }
          ],
          // Use onboarding_step from user state instead of tenant_onboarding.current_step
          current_step: journeyState.onboarding_step || 'company_profile',
          steps: [
            {
              key: 'company_profile',
              required: true,
              status: journeyState.onboarding_step === 'company_profile' ? 'ACTIVE' : 
                      journeyState.onboarding_step === 'select_path' ? 'COMPLETED' : 'PENDING',
              updated_at: journeyState.onboarding_step === 'select_path' ? Date.now() : null,
              completed_by: journeyState.onboarding_step === 'select_path' ? journeyState.user_id : null,
              step_data: {}
            },
            {
              key: 'select_path',
              required: true,
              status: journeyState.onboarding_step === 'select_path' ? 'ACTIVE' : 
                      journeyState.onboarding_step === 'create_first_agent' ? 'COMPLETED' : 'PENDING',
              updated_at: journeyState.onboarding_step === 'create_first_agent' ? Date.now() : null,
              completed_by: journeyState.onboarding_step === 'create_first_agent' ? journeyState.user_id : null,
              step_data: {}
            }
          ],
          completed_steps: journeyState.onboarding_step === 'select_path' ? ['company_profile'] : 
                          journeyState.onboarding_step === 'create_first_agent' ? ['company_profile', 'select_path'] : [],
          skipped_steps: [],
          auto_skipped_steps: [],
          overall_progress: {
            required_total: 2,
            required_completed: journeyState.onboarding_step === 'select_path' ? 1 : 
                               journeyState.onboarding_step === 'create_first_agent' ? 2 : 0,
            score: journeyState.onboarding_step === 'select_path' ? 0.5 : 
                   journeyState.onboarding_step === 'create_first_agent' ? 1.0 : 0,
            completed_at: null
          },
          path_progress: {
            path_id: journeyInfo?.onboarding_progress?.chosen_path || 'agent_builder',
            total_steps: 2,
            completed_steps: journeyState.onboarding_step === 'select_path' ? 1 : 
                            journeyState.onboarding_step === 'create_first_agent' ? 2 : 0,
            active_step: journeyState.onboarding_step || 'company_profile',
            completion_percentage: journeyState.onboarding_step === 'select_path' ? 50 : 
                                   journeyState.onboarding_step === 'create_first_agent' ? 100 : 0,
            estimated_remaining_time: journeyState.onboarding_step === 'select_path' ? 5 : 
                                      journeyState.onboarding_step === 'create_first_agent' ? 0 : 10
          },
          state: journeyState.status === 'HAS_TENANTS' ? 'COMPLETED' : 'ACTIVE',
          started_at: journeyInfo?.user_created_at || Date.now(),
          updated_at: Date.now(),
          completed_at: journeyState.status === 'HAS_TENANTS' ? Date.now() : null,
          user_context: {
            goal: journeyInfo?.onboarding_progress?.chosen_path || 'build_agent',
            team_size: journeyInfo?.is_multi_tenant ? 'team' : 'solo'
          },
          session_data: {}
        };
      } catch (error: any) {
        // Debug logging to see what error we're getting
        console.error('❌ Onboarding flow error:', error);
        console.error('❌ Error details:', {
          message: error.message,
          status: error.status,
          response: error.response?.data
        });
        
        // If the endpoint fails or returns no onboarding data, throw the error
        // This will be handled by the OnboardingFlowContainer error state
        throw error;
      }
    },
    enabled,
    staleTime: 30 * 1000, // 30 seconds
    refetchOnWindowFocus: true,
    retry: (failureCount, error: any) => {
      // Don't retry on 404 - endpoint might not be implemented yet
      if (error.status === 404 || error.response?.status === 404) {
        return false;
      }
      // Retry up to 2 times for other errors
      return failureCount < 2;
    },
  });
}

// Select onboarding path
export function useSelectPath() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: SelectPathRequest): Promise<SelectPathResponse> => {
      const axios = (await import('axios')).default;
      const token = localStorage.getItem('auth_token');
      const response = await axios.post(
        ONBOARDING_ENDPOINTS.SELECT_PATH(),
        data,
        {
          baseURL: import.meta.env.VITE_API_BASE_URL || '',
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    },
    onSuccess: () => {
      // Invalidate flow state to refetch with new path
      queryClient.invalidateQueries({ queryKey: onboardingKeys.flow() });
      queryClient.invalidateQueries({ queryKey: ['user-state'] });
    },
    onError: (err: any) => {
      // Handle specific error codes
      if (err.response?.status === 400) {
        console.warn('Invalid path_id or path not available');
      } else if (err.response?.status === 403) {
        console.warn('Access denied - user not a member of tenant');
      }
    },
  });
}

// Complete onboarding step
export function useCompleteStep() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: CompleteStepRequest): Promise<CompleteStepResponse> => {
      const axios = (await import('axios')).default;
      const token = localStorage.getItem('auth_token');
      const response = await axios.post(
        ONBOARDING_ENDPOINTS.COMPLETE_STEP(data.step_key),
        data.step_data, // Send step data directly in request body
        {
          baseURL: import.meta.env.VITE_API_BASE_URL || '',
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    },
    onMutate: async (data) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: onboardingKeys.flow() });
      const previousFlow = queryClient.getQueryData<OnboardingFlowState>(onboardingKeys.flow());
      
      if (previousFlow) {
        queryClient.setQueryData<OnboardingFlowState>(onboardingKeys.flow(), (old) => {
          if (!old || !old.steps) return old;
          return {
            ...old,
            steps: old.steps.map(step => 
              step.key === data.step_key 
                ? { 
                    ...step, 
                    status: 'COMPLETED' as const,
                    step_data: data.step_data,
                    updated_at: Date.now(),
                    completed_by: 'current_user' // This would come from auth context
                  }
                : step
            ),
            completed_steps: [...(old.completed_steps || []), data.step_key],
            // Note: current_step will be updated by the server response
          };
        });
      }
      
      return { previousFlow };
    },
    onError: (err: any, data, context) => {
      // Rollback on error
      if (context?.previousFlow) {
        queryClient.setQueryData(onboardingKeys.flow(), context.previousFlow);
      }
      
      // Handle specific error codes
      if (err.response?.status === 409) {
        console.warn('Step conflict - step may already be completed or not available');
      } else if (err.response?.status === 400) {
        console.warn('Invalid step data or missing required fields');
      }
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: onboardingKeys.flow() });
      queryClient.invalidateQueries({ queryKey: ['user-state'] });
    },
  });
}

// Skip onboarding step
export function useSkipStep() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: SkipStepRequest): Promise<SkipStepResponse> => {
      const axios = (await import('axios')).default;
      const token = localStorage.getItem('auth_token');
      const response = await axios.post(
        ONBOARDING_ENDPOINTS.SKIP_STEP(data.step_key),
        {
          reason_code: data.reason_code || 'user_preference',
          reason_text: data.reason_text
        },
        {
          baseURL: import.meta.env.VITE_API_BASE_URL || '',
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: onboardingKeys.flow() });
      queryClient.invalidateQueries({ queryKey: ['user-state'] });
    },
    onError: (err: any) => {
      // Handle specific error codes
      if (err.response?.status === 400) {
        console.warn('Cannot skip required step or invalid step');
      } else if (err.response?.status === 403) {
        console.warn('Access denied - user not a member of tenant');
      }
    },
  });
}

// Initialize onboarding
export function useInitializeOnboarding() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data?: InitializeOnboardingRequest): Promise<InitializeOnboardingResponse> => {
      const axios = (await import('axios')).default;
      const token = localStorage.getItem('auth_token');
      const response = await axios.post(
        ONBOARDING_ENDPOINTS.INITIALIZE_ONBOARDING(),
        data || {},
        {
          baseURL: import.meta.env.VITE_API_BASE_URL || '',
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: onboardingKeys.flow() });
      queryClient.invalidateQueries({ queryKey: onboardingKeys.paths() });
      queryClient.invalidateQueries({ queryKey: ['user-state'] });
    },
    onError: (err: any) => {
      // Handle specific error codes
      if (err.response?.status === 400) {
        console.warn('Onboarding already initialized');
      } else if (err.response?.status === 403) {
        console.warn('Access denied - user not a member of tenant');
      }
    },
  });
}

// Helper function to get next step
function getNextStep(steps: any[], currentStepKey: string): string | null {
  const currentIndex = steps.findIndex(step => step.key === currentStepKey);
  if (currentIndex === -1 || currentIndex === steps.length - 1) return null;
  
  // Find next active step
  for (let i = currentIndex + 1; i < steps.length; i++) {
    if (steps[i].status === 'ACTIVE' || steps[i].status === 'PENDING') {
      return steps[i].key;
    }
  }
  
  return null;
}
