import { createContext, useContext, type ReactNode } from 'react';

interface TypingContextType {
  isTyping: boolean;
}

const TypingContext = createContext<TypingContextType | undefined>(undefined);

interface TypingProviderProps {
  children: ReactNode;
}

export function TypingProvider({ children }: TypingProviderProps) {
  const value: TypingContextType = {
    isTyping: false,
  };

  return (
    <TypingContext.Provider value={value}>
      {children}
    </TypingContext.Provider>
  );
}

export function useTyping() {
  const context = useContext(TypingContext);
  if (context === undefined) {
    throw new Error('useTyping must be used within a TypingProvider');
  }
  return context;
}
