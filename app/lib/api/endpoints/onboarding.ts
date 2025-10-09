// Branching Onboarding API endpoints

export const ONBOARDING_ENDPOINTS = {
  // Get available onboarding paths
  GET_AVAILABLE_PATHS: () => `/tenant-onboarding/paths`,
  
  // Get current onboarding flow state
  GET_ONBOARDING_FLOW: () => `/tenant-onboarding/flow`,
  
  // Select onboarding path
  SELECT_PATH: () => `/tenant-onboarding/path/select`,
  
  // Complete onboarding step
  COMPLETE_STEP: (stepId: string) => `/tenant-onboarding/step/${stepId}/complete`,
  
  // Skip onboarding step
  SKIP_STEP: (stepId: string) => `/tenant-onboarding/step/${stepId}/skip`,
  
  // Initialize onboarding
  INITIALIZE_ONBOARDING: () => `/tenant-onboarding/initialize`,
} as const;

export type OnboardingEndpoint = 
  | ReturnType<typeof ONBOARDING_ENDPOINTS.GET_AVAILABLE_PATHS>
  | ReturnType<typeof ONBOARDING_ENDPOINTS.GET_ONBOARDING_FLOW>
  | ReturnType<typeof ONBOARDING_ENDPOINTS.SELECT_PATH>
  | ReturnType<typeof ONBOARDING_ENDPOINTS.COMPLETE_STEP>
  | ReturnType<typeof ONBOARDING_ENDPOINTS.SKIP_STEP>
  | ReturnType<typeof ONBOARDING_ENDPOINTS.INITIALIZE_ONBOARDING>;
