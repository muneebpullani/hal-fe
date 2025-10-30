/**
 * Utility functions for generating consistent page titles
 * Main title format: "{Page Name} - Hal AI"
 */

export interface PageMeta {
  title: string;
  description: string;
}

/**
 * Generate page meta with consistent title format
 * @param pageName - The name of the page (e.g., "Dashboard", "Login", "Settings")
 * @param description - Optional description for the page
 * @returns Meta object with title and description
 */
export function generatePageMeta(pageName: string, description?: string): PageMeta {
  const title = `${pageName} - Hal AI`;
  const defaultDescription = `Hal AI ${pageName.toLowerCase()} page`;
  
  return {
    title,
    description: description || defaultDescription
  };
}

/**
 * Generate meta function for React Router routes
 * @param pageName - The name of the page
 * @param description - Optional description for the page
 * @returns Meta function that returns the meta array
 */
export function createMetaFunction(pageName: string, description?: string) {
  return function meta() {
    const { title, description: desc } = generatePageMeta(pageName, description);
    return [
      { title },
      { name: "description", content: desc },
    ];
  };
}

/**
 * Common page titles and descriptions
 */
export const PAGE_TITLES = {
  // Authentication
  LOGIN: { name: "Login", description: "Sign in to your Hal AI account" },
  SIGNUP: { name: "Sign Up", description: "Create your Hal AI account" },
  
  // Main App
  DASHBOARD: { name: "Dashboard", description: "Overview of your AI assistant performance and system health" },
  AGENTS: { name: "Agents", description: "Manage your AI agents and configurations" },
  CHATS: { name: "Chats", description: "View and manage your chat conversations" },
  ANALYTICS: { name: "Analytics", description: "Detailed analytics and insights for your AI assistant" },
  SETTINGS: { name: "Settings", description: "Configure your account and system settings" },
  
  // Agent Management
  CREATE_AGENT: { name: "Create Agent", description: "Create a new AI agent" },
  CONFIGURE_AGENT: { name: "Configure Agent", description: "Configure your AI agent settings" },
  
  // Channels & Platforms
  CONNECTIONS: { name: "Connections", description: "Manage your platform connections and integrations" },
  WHATSAPP: { name: "WhatsApp", description: "Configure WhatsApp integration" },
  INSTAGRAM: { name: "Instagram", description: "Configure Instagram integration" },
  WEB_CHAT: { name: "Web Chat", description: "Configure web chat integration" },
  
  // Data Management
  DATA_TABLES: { name: "Data Tables", description: "Manage your data tables and structured information" },
  CREATE_TABLE: { name: "Create Table", description: "Create a new data table" },
  EDIT_TABLE: { name: "Edit Table", description: "Edit your data table" },
  WIKI: { name: "Wiki", description: "Manage your knowledge base and wiki content" },
  CREATE_WIKI: { name: "Create Wiki", description: "Create new wiki content" },
  EDIT_WIKI: { name: "Edit Wiki", description: "Edit your wiki content" },
  
  // Onboarding
  ONBOARDING: { name: "Getting Started", description: "Complete your Hal AI setup" },
  COMPANY_SETUP: { name: "Company Setup", description: "Set up your company profile" },
  COMPANY_PROFILE: { name: "Company Profile", description: "Complete your company profile" },
  PATH_SELECTION: { name: "Choose Your Path", description: "Select how you want to get started" },
  CREATE_FIRST_AGENT: { name: "Create Agent", description: "Create your first AI agent" },
  CONNECT_CHANNEL: { name: "Connect Channel", description: "Connect your communication platform" },
  TEST_MESSAGE: { name: "Test Agent", description: "Test your AI agent with a sample message" },
  EXPLORE_PLATFORM: { name: "Explore Platform", description: "Discover all Hal AI features" },
  
  // Team & Users
  TEAM: { name: "Team", description: "Manage your team members and permissions" },
  USERS: { name: "Users", description: "Manage user accounts and access" },
  INVITATIONS: { name: "Invitations", description: "Manage team invitations" },
  
  // Tools & Integrations
  TOOLS: { name: "Tools", description: "Manage your AI tools and integrations" },
  TENANT_PROVIDERS: { name: "Model Providers", description: "Configure your AI model providers" },
  ADD_PROVIDER: { name: "Add Provider", description: "Add a new AI model provider" },
  EDIT_PROVIDER: { name: "Edit Provider", description: "Edit your AI model provider settings" },
  
  // Monitoring & Testing
  CHAT_MONITOR: { name: "Chat Monitor", description: "Monitor live chat conversations" },
  CHAT_PLAYGROUND: { name: "Chat Playground", description: "Test and experiment with your AI agent" },
  WEBCHAT_TEST: { name: "Webchat Test", description: "Test your webchat integration" },
  PUBLIC_CHAT: { name: "Public Chat", description: "Public chat interface" },
  
  // Billing & Management
  BILLING: { name: "Billing", description: "Manage your subscription and billing" },
  PLATFORMS: { name: "Platforms", description: "Manage your connected platforms" },
  QUERY_MANAGEMENT: { name: "Query Management", description: "Manage your AI queries and responses" },
  
  // Error Pages
  ERROR: { name: "Error", description: "An error occurred" },
  NOT_FOUND: { name: "Page Not Found", description: "The requested page could not be found" },
} as const;

/**
 * Get page meta by key
 * @param key - The page key from PAGE_TITLES
 * @returns PageMeta object
 */
export function getPageMeta(key: keyof typeof PAGE_TITLES): PageMeta {
  const page = PAGE_TITLES[key];
  return generatePageMeta(page.name, page.description);
}

/**
 * Create meta function by page key
 * @param key - The page key from PAGE_TITLES
 * @returns Meta function
 */
export function createMetaByKey(key: keyof typeof PAGE_TITLES) {
  const page = PAGE_TITLES[key];
  return createMetaFunction(page.name, page.description);
}








