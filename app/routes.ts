import { type RouteConfig, route } from "@react-router/dev/routes";


export default [
  route(null, "components/AppLayout.tsx", [
    route("/", "routes/redirect-to-dashboard.tsx"),
    route("login", "routes/login.tsx"),
    route("signup", "routes/signup.tsx"),
    route(null, "components/ProtectedLayout.tsx", [
      route("onboarding", "routes/onboarding.tsx"),
      route("invitations", "routes/invitations.tsx"),
      route("dashboard", "routes/dashboard.tsx"),
      route("chats", "routes/chats.tsx"),
      route("platforms", "routes/platforms.tsx"),
      route("ai", "routes/ai.tsx"),
      route("analytics", "routes/analytics.tsx"),
      route("users", "routes/users.tsx"),
      route("settings", "routes/settings.tsx"),
      route("billing", "routes/billing.tsx"),
      // Add more protected routes here as needed
    ]),
  ]),
] satisfies RouteConfig;
