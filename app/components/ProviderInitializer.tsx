import React, { useEffect, useState } from 'react';

interface ProviderInitializerProps {
  children: React.ReactNode;
  delay?: number;
}

export function ProviderInitializer({ children, delay = 100 }: ProviderInitializerProps) {
  const [isReady, setIsReady] = useState(true); // Always ready - don't delay auth context

  useEffect(() => {
    // Check if we're in Safari
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    
    if (isSafari) {
      console.log(`🍎 Safari detected: Auth context is ready immediately`);
      // Don't delay the auth context - let it initialize immediately
      setIsReady(true);
    } else {
      // For other browsers, initialize immediately
      console.log('🌐 Non-Safari browser: Auth context ready immediately');
      setIsReady(true);
    }
  }, [delay]);

  // Always render children immediately - don't delay auth context
  return <>{children}</>;
}
