import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

// User types
interface User {
  web_user_id: string;
  name: string;
  user_type: string;
  lastInteraction?: Date;
}

interface UserContextType {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  initializeUser: () => Promise<void>;
  updateLastInteraction: () => void;
  clearUser: () => void;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

interface UserProviderProps {
  children: ReactNode;
}

// LocalStorage keys
const USER_STORAGE_KEY = 'hal_chatbox_user';
const LAST_INTERACTION_KEY = 'hal_chatbox_last_interaction';

// Storage utilities
const saveUserToStorage = (user: User) => {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  localStorage.setItem(LAST_INTERACTION_KEY, Date.now().toString());
};

const loadUserFromStorage = (): User | null => {
  const userData = localStorage.getItem(USER_STORAGE_KEY);
  const lastInteraction = localStorage.getItem(LAST_INTERACTION_KEY);
  
  if (!userData) return null;
  
  try {
    const user = JSON.parse(userData);
    if (lastInteraction) {
      user.lastInteraction = new Date(parseInt(lastInteraction));
    }
    return user;
  } catch (error) {
    console.error('Error parsing user data from storage:', error);
    return null;
  }
};

const clearUserFromStorage = () => {
  localStorage.removeItem(USER_STORAGE_KEY);
  localStorage.removeItem(LAST_INTERACTION_KEY);
};

export function UserProvider({ children }: UserProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const initializeUser = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Check if user exists in localStorage
      const storedUser = loadUserFromStorage();
      
      if (storedUser?.web_user_id) {
        // Use stored user
        console.log('Using stored webchat user data');
        setUser(storedUser);
        setIsLoading(false);
        return;
      }
      
      // Create a guest user for webchat
      const userData: User = {
        web_user_id: `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: 'Guest User',
        user_type: 'guest',
        lastInteraction: new Date(),
      };

      setUser(userData);
      saveUserToStorage(userData);
      console.log('Webchat user initialized successfully');

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize user';
      setError(errorMessage);
      console.error('Error initializing webchat user:', err);
      clearUserFromStorage();
    } finally {
      setIsLoading(false);
    }
  };

  const updateLastInteraction = () => {
    if (user) {
      const updatedUser = { ...user, lastInteraction: new Date() };
      setUser(updatedUser);
      saveUserToStorage(updatedUser);
    }
  };

  const clearUser = () => {
    setUser(null);
    clearUserFromStorage();
  };

  const refreshUser = async () => {
    await initializeUser();
  };

  // Initialize user on mount
  useEffect(() => {
    initializeUser();
  }, []);

  const value: UserContextType = {
    user,
    isLoading,
    error,
    initializeUser,
    updateLastInteraction,
    clearUser,
    refreshUser,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
