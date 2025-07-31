// src/context/authContext.tsx
'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Magic } from 'magic-sdk';
import { User } from '../app/core/types';

interface AuthContextType {
  isLoggedIn: boolean;
  user: User | null;
  jwt: string | null;
  login: (token: string, userData: User) => void;
  logout: () => Promise<void>;
  isAuthLoaded: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [jwt, setJwt] = useState<string | null>(null);
  const [isAuthLoaded, setIsAuthLoaded] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('authUser');
      
      // We are now fully relying on HttpOnly cookie set by backend.
      // Frontend state for jwt is only updated by the login/logout functions.

      if (storedUser) {
        try {
          const parsedUser: User = JSON.parse(storedUser);
          setIsLoggedIn(true);
          setUser(parsedUser);
          // JWT state here will be null initially, until a login happens
        } catch (e) {
          console.error("AuthContext: Failed to parse stored user data:", e);
          localStorage.removeItem('authUser');
        }
      }
      setIsAuthLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthLoaded && typeof window !== 'undefined') {
      if (isLoggedIn && user) {
        localStorage.setItem('authUser', JSON.stringify(user));
      } else {
        localStorage.removeItem('authUser');
      }
    }
  }, [isLoggedIn, user, isAuthLoaded]);

  const login = (token: string, userData: User) => {
    setIsLoggedIn(true);
    setUser(userData);
    setJwt(token); // Set JWT state for client-side components (from API response body)
    // CRITICAL CHANGE: NO document.cookie SETTING HERE ANYMORE
    localStorage.setItem('authUser', JSON.stringify(userData));
  };

  const logout = async () => {
    try {
      if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_MAGIC_PUBLISHABLE_KEY) {
        const magic = new Magic(process.env.NEXT_PUBLIC_MAGIC_PUBLISHABLE_KEY);
        const isMagicUserLoggedIn = await magic.user.isLoggedIn();
        if (isMagicUserLoggedIn) {
            await magic.user.logout();
            console.log("AuthContext: Successfully logged out from Magic session.");
        }
      }
    } catch (error) {
        console.error("AuthContext: Error logging out from Magic:", error);
    } finally {
        setIsLoggedIn(false);
        setUser(null);
        setJwt(null); // Clear JWT state on logout
        // CRITICAL CHANGE: NO document.cookie CLEARING HERE ANYMORE
        localStorage.removeItem('authUser');
    }
  };

  const contextValue: AuthContextType = {
    isLoggedIn,
    user,
    jwt,
    login,
    logout,
    isAuthLoaded,
  };

  return (
    <AuthContext.Provider value={contextValue}>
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