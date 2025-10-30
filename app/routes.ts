import { type RouteConfig, route } from "@react-router/dev/routes";


export default [
  route(null, "components/AppLayout.tsx", [
    route("/", "routes/redirect-to-dashboard.tsx"),
    route("login", "routes/login.tsx"),
    route("signup", "routes/signup.tsx"),
    // Public chat route - accessible without authentication
    route(":tenantSlug/chat", "routes/public-chat.tsx"),
    route(null, "components/OnboardingLayout.tsx", [
      route("onboarding", "routes/onboarding.tsx"),
      route("onboarding/company-profile", "routes/onboarding/company-profile.tsx"),
      route("onboarding/path-selection", "routes/onboarding/path-selection.tsx"),
      route("onboarding/company-setup", "routes/onboarding/company-setup.tsx"),
      route("onboarding/create-agent", "routes/onboarding/create-agent.tsx"),
      route("onboarding/create-agent-later", "routes/onboarding/create-agent-later.tsx"),
      route("onboarding/connect-channel", "routes/onboarding/connect-channel.tsx"),
      route("onboarding/test-message", "routes/onboarding/test-message.tsx"),
      route("onboarding/invite-members", "routes/onboarding/invite-members.tsx"),
      route("onboarding/explore-platform", "routes/onboarding/explore-platform.tsx"),
    ]),
    route(null, "components/ProtectedLayout.tsx", [
      route("invitations", "routes/invitations.tsx"),
      route("dashboard", "routes/dashboard.tsx"),
      route("query-management", "routes/query-management.tsx"),
      route("chat-monitor", "routes/chat-monitor.tsx"),
      route("chat-playground", "routes/chat-playground.tsx"),
          route("agents", "routes/agents.tsx"),
          route("agents/create", "routes/agents/create.tsx"),
          route("agents/:agentId/configure", "routes/agents/configure.tsx"),
      route("tools", "routes/tools.tsx"),
      route("data/wiki", "routes/data/wiki.tsx"),
      route("data/wiki/create", "routes/data/wiki/create.tsx"),
      route("data/wiki/edit/:recordKey", "routes/data/wiki/edit.tsx"),
      route("data/tables", "routes/data/tables.tsx"),
      route("data/tables/create", "routes/data/tables/create-with-api.tsx"),
      route("data/tables/edit/:tableId", "routes/data/tables/edit.tsx"),
      route("connections", "routes/connections.tsx"),
      route("team", "routes/team.tsx"),
      route("chats", "routes/chats.tsx"),
      route("platforms", "routes/platforms.tsx"),
      route("ai", "routes/ai.tsx"),
      route("analytics", "routes/analytics.tsx"),
      route("users", "routes/users.tsx"),
      route("settings", "routes/settings.tsx"),
      route("tenant-providers", "routes/tenant-providers.tsx"),
      route("tenant-providers/add", "routes/tenant-providers/add.tsx"),
      route("tenant-providers/:provider/edit", "routes/tenant-providers/edit.tsx"),
      route("billing", "routes/billing.tsx"),
      // Add more protected routes here as needed
    ]),
  ]),
  // Catch-all route for 404 errors
  route("*", "routes/error.tsx"),
] satisfies RouteConfig;
