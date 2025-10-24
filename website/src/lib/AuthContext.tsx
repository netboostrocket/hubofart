'use client';

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (firstName: string, lastName: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('hubofart_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('hubofart_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Get stored users
    const storedUsers = localStorage.getItem('hubofart_users');
    const users = storedUsers ? JSON.parse(storedUsers) : [];

    // Find user
    const foundUser = users.find((u: any) => u.email === email);

    if (!foundUser) {
      return { success: false, error: 'Account not found. Please register first.' };
    }

    if (foundUser.password !== password) {
      return { success: false, error: 'Incorrect password. Please try again.' };
    }

    // Create user session (without password)
    const userSession: User = {
      id: foundUser.id,
      email: foundUser.email,
      firstName: foundUser.firstName,
      lastName: foundUser.lastName,
      createdAt: foundUser.createdAt,
    };

    setUser(userSession);
    localStorage.setItem('hubofart_user', JSON.stringify(userSession));

    return { success: true };
  }, []);

  const register = useCallback(async (firstName: string, lastName: string, email: string, password: string) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Get stored users
    const storedUsers = localStorage.getItem('hubofart_users');
    const users = storedUsers ? JSON.parse(storedUsers) : [];

    // Check if email already exists
    const existingUser = users.find((u: any) => u.email === email);
    if (existingUser) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    // Create new user
    const newUser = {
      id: `user_${Date.now()}`,
      firstName,
      lastName,
      email,
      password, // In production, this would be hashed on the backend
      createdAt: new Date().toISOString(),
    };

    // Save to users list
    users.push(newUser);
    localStorage.setItem('hubofart_users', JSON.stringify(users));

    // Create user session (without password)
    const userSession: User = {
      id: newUser.id,
      email: newUser.email,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      createdAt: newUser.createdAt,
    };

    setUser(userSession);
    localStorage.setItem('hubofart_user', JSON.stringify(userSession));

    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('hubofart_user');
  }, []);

  const updateUser = useCallback((userData: Partial<User>) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      const updatedUser = { ...prevUser, ...userData };
      localStorage.setItem('hubofart_user', JSON.stringify(updatedUser));
      return updatedUser;
    });
  }, []);

  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
