import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from "react-router";
import { QueryProvider } from "./contexts/app/QueryProvider";
import { AuthProvider } from "./contexts/AuthContext";
import { lazy, Suspense } from "react";
import { ErrorBoundary as AppErrorBoundary } from "./components/ErrorBoundary";
import { FCMErrorBoundary } from "./components/FCMErrorBoundary";
import { Toaster } from "./components/ui/sonner";
import "./globals.css";

// Lazy load FCMProvider for better performance
const FCMProvider = lazy(() => import("./contexts/FCMProvider").then(module => ({ default: module.FCMProvider })));


export const links = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const location = useLocation();
  
  // Check if current route is a webchat route
  // Webchat routes: /:tenantSlug/chat
  const isWebchatRoute = /^\/[^\/]+\/chat\/?/.test(location.pathname);
  
  return (
    <AppErrorBoundary>
      <QueryProvider>
        {isWebchatRoute ? (
          // Webchat routes: No AuthProvider (uses ChatboxProvider instead)
          <FCMErrorBoundary>
            <Suspense fallback={
              <div className="flex items-center justify-center min-h-screen bg-background">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-sm text-muted-foreground">Loading notifications...</p>
                </div>
              </div>
            }>
              <FCMProvider>
                <Outlet />
                <Toaster />
              </FCMProvider>
            </Suspense>
          </FCMErrorBoundary>
        ) : (
          // Dashboard routes: Use AuthProvider
          <AuthProvider>
            <FCMErrorBoundary>
              <Suspense fallback={
                <div className="flex items-center justify-center min-h-screen bg-background">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-sm text-muted-foreground">Loading notifications...</p>
                  </div>
                </div>
              }>
                <FCMProvider>
                  <Outlet />
                  <Toaster />
                </FCMProvider>
              </Suspense>
            </FCMErrorBoundary>
          </AuthProvider>
        )}
      </QueryProvider>
    </AppErrorBoundary>
  );
}

export function ErrorBoundary({ error }: { error: unknown }) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if ((import.meta as any).env?.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
