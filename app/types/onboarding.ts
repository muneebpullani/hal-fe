// Branching Onboarding Types - Updated for new system

export type OnboardingStatus = 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'SKIPPED' | 'DISABLED' | 'NOT_APPLICABLE';

export interface OnboardingStep {
  key: string;
  required: boolean;
  status: OnboardingStatus;
  updated_at: number | null;
  completed_by: string | null;
  step_data: Record<string, any>;
  reason_code?: string | null;
  reason_text?: string | null;
}

export interface OnboardingProgress {
  required_total: number;
  required_completed: number;
  score: number;
  completed_at?: number | null;
}

export interface PathProgress {
  path_id: string;
  total_steps: number;
  completed_steps: number;
  active_step: string;
  completion_percentage: number;
  estimated_remaining_time: number;
}

export interface OnboardingPath {
  id: string;
  name: string;
  description: string;
  is_default: boolean;
  steps: string[];
  success_criteria: Record<string, boolean>;
}

export interface OnboardingFlowState {
  tenant_id: string;
  flow_id: string;
  chosen_path: string | null;
  available_paths: OnboardingPath[];
  current_step: string | null;
  steps: OnboardingStep[];
  completed_steps: string[];
  skipped_steps: string[];
  auto_skipped_steps: string[];
  overall_progress: OnboardingProgress;
  path_progress: PathProgress | null;
  state: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
  started_at: number;
  updated_at: number;
  completed_at: number | null;
  user_context: Record<string, any>;
  session_data: Record<string, any>;
}

// API Request/Response Types
export interface SelectPathRequest {
  path_id: string;
}

export interface SelectPathResponse {
  success: boolean;
  message: string;
  selected_path: string;
  next_step: string;
  available_actions: string[];
}

export interface CompleteStepRequest {
  step_key: string;
  step_data: Record<string, any>;
}

export interface CompleteStepResponse {
  success: boolean;
  message: string;
  completed_step: string;
  next_step: string;
  progress: {
    overall_score: number;
    path_completion: number;
  };
}

export interface SkipStepRequest {
  step_key: string;
  reason_code?: string;
  reason_text?: string;
}

export interface SkipStepResponse {
  success: boolean;
  message: string;
  skipped_step: string;
  next_step: string;
  progress: {
    overall_score: number;
    path_completion: number;
  };
}

export interface InitializeOnboardingRequest {
  preferred_path?: string;
}

export interface InitializeOnboardingResponse {
  success: boolean;
  message: string;
  initialized_at: number;
  first_step: string;
  available_paths: string[];
}

// User Journey State Response Types
export interface UserJourneyState {
  status: 'HAS_TENANTS_NEEDS_ONBOARDING' | 'HAS_TENANTS' | 'needs_tenant' | 'HAS_INVITATIONS' | 'USER_NOT_FOUND' | 'ERROR';
  user_id: string;
  active_tenant_count: number;
  pending_invitations: number;
  onboarding_step: string | null;
  onboarding_completed: boolean;
  current_tenant: {
    tenant_id: string;
    tenant_name: string;
    tenant_slug: string;
    role: string;
    status: string;
  } | null;
  available_tenants: {
    tenant_id: string;
    tenant_name: string;
    tenant_slug: string;
    role: string;
    status: string;
  }[];
  invitations: any[];
  tenant_onboarding: {
    tenant_id: string;
    is_complete: boolean;
    current_step: string | null;
    completed_steps: string[];
    required_steps: string[];
    progress_score: number;
    next_step: {
      key: string;
      required: boolean;
      status: 'ACTIVE' | 'PENDING' | 'COMPLETED' | 'SKIPPED';
      step_data: Record<string, any>;
    } | null;
  } | null;
  journey_info: {
    user_created_at: number;
    user_email: string;
    user_display_name: string;
    tenant_creation_info: {
      tenant_id: string;
      tenant_name: string;
      tenant_slug: string;
      created_at: number;
      role: string;
      is_owner: boolean;
    }[];
    onboarding_progress: {
      chosen_path: string;
      current_step: string;
      overall_progress: {
        required_total: number;
        required_completed: number;
        score: number;
      };
    };
    total_tenants: number;
    is_multi_tenant: boolean;
  };
  routing_recommendations: {
    next_action: string;
    suggested_route: string;
    priority: 'high' | 'medium' | 'low';
    reasoning: string;
    estimated_time: string;
  };
  permissions: string[];
  error: string | null;
}

// Onboarding step keys for new branching system
export type OnboardingStepKey = 
  | 'company_profile'
  | 'select_path'
  | 'create_first_agent'
  | 'create_first_agent_later'
  | 'connect_channel'
  | 'first_test_message'
  | 'invite_members'
  | 'explore_platform';

export const ONBOARDING_STEPS = {
  COMPANY_PROFILE: 'company_profile' as const,
  SELECT_PATH: 'select_path' as const,
  CREATE_FIRST_AGENT: 'create_first_agent' as const,
  CREATE_FIRST_AGENT_LATER: 'create_first_agent_later' as const,
  CONNECT_CHANNEL: 'connect_channel' as const,
  FIRST_TEST_MESSAGE: 'first_test_message' as const,
  INVITE_MEMBERS: 'invite_members' as const,
  EXPLORE_PLATFORM: 'explore_platform' as const,
} as const;

// Step configuration for UI
export interface OnboardingStepConfig {
  key: OnboardingStepKey;
  title: string;
  description: string;
  route: string;
  required: boolean;
  icon?: string;
  paths?: string[]; // Which paths include this step
}

export const ONBOARDING_STEP_CONFIGS: OnboardingStepConfig[] = [
  {
    key: ONBOARDING_STEPS.COMPANY_PROFILE,
    title: 'Company Profile',
    description: 'Set up your company profile',
    route: '/onboarding/company-profile',
    required: true,
    icon: 'building',
    paths: ['agent_builder', 'team_setup', 'explorer'],
  },
  {
    key: ONBOARDING_STEPS.SELECT_PATH,
    title: 'Choose Your Path',
    description: 'Select how you want to get started',
    route: '/onboarding/path-selection',
    required: true,
    icon: 'route',
    paths: ['agent_builder', 'team_setup', 'explorer'],
  },
  {
    key: ONBOARDING_STEPS.CREATE_FIRST_AGENT,
    title: 'Create Agent',
    description: 'Build your first AI assistant',
    route: '/onboarding/create-agent',
    required: true,
    icon: 'bot',
    paths: ['agent_builder'],
  },
  {
    key: ONBOARDING_STEPS.CREATE_FIRST_AGENT_LATER,
    title: 'Create Agent Later',
    description: 'Set up your AI assistant',
    route: '/onboarding/create-agent-later',
    required: true,
    icon: 'bot',
    paths: ['team_setup'],
  },
  {
    key: ONBOARDING_STEPS.CONNECT_CHANNEL,
    title: 'Connect Channel',
    description: 'Link your communication platform',
    route: '/onboarding/connect-channel',
    required: true,
    icon: 'message-circle',
    paths: ['agent_builder', 'team_setup'],
  },
  {
    key: ONBOARDING_STEPS.FIRST_TEST_MESSAGE,
    title: 'Test Agent',
    description: 'Send your first test message',
    route: '/onboarding/test-message',
    required: true,
    icon: 'play',
    paths: ['agent_builder', 'team_setup'],
  },
  {
    key: ONBOARDING_STEPS.INVITE_MEMBERS,
    title: 'Invite Team',
    description: 'Add team members to collaborate',
    route: '/onboarding/invite-members',
    required: false,
    icon: 'users',
    paths: ['team_setup'],
  },
  {
    key: ONBOARDING_STEPS.EXPLORE_PLATFORM,
    title: 'Explore Platform',
    description: 'Discover all features and capabilities',
    route: '/onboarding/explore-platform',
    required: true,
    icon: 'compass',
    paths: ['explorer'],
  },
];

// Path configurations
export const ONBOARDING_PATHS = {
  AGENT_BUILDER: 'agent_builder' as const,
  TEAM_SETUP: 'team_setup' as const,
  EXPLORER: 'explorer' as const,
} as const;
