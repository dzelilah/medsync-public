"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  name: string;
  role: 'ADMIN' | 'DOCTOR' | 'PATIENT';
  email: string;
}

interface LoginCredentials {
  identifier: string;
  password: string;
  role: 'ADMIN' | 'DOCTOR' | 'PATIENT';
}

interface DecodedToken {
  sub: string;
  role: string;
  userId: number;
  exp: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true); // Start as true
  const router = useRouter();

  useEffect(() => {
    const initializeAuth = () => {
      console.log("[AuthContext] Initializing...");
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        console.log(`[AuthContext] Found token: ${!!storedToken}, Found user: ${!!storedUser}`);

        if (storedToken && storedUser) {
          const decodedToken: DecodedToken = jwtDecode(storedToken);
          if (decodedToken.exp * 1000 > Date.now()) {
            console.log("[AuthContext] Token is valid. Setting user and token.");
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
          } else {
            console.log("[AuthContext] Token is expired. Clearing storage.");
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        }
      } catch (error) {
        console.error("[AuthContext] Initialization failed:", error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } finally {
        console.log("[AuthContext] Initialization finished. Setting loading to false.");
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (credentials: LoginCredentials) => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8081/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const data = await response.json();
      const loggedInUser: User = {
        id: data.id,
        name: data.name,
        role: data.role,
        email: data.email,
      };

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(loggedInUser));
      setToken(data.token);
      setUser(loggedInUser);

    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    console.log("[AuthContext] Logging out.");
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    // Immediately redirect to login page
    router.push('/auth/login');
  };

  // The source of truth for authentication is the presence of a token.
  const isAuthenticated = !!token;
  console.log(`[AuthContext] State check: loading=${loading}, isAuthenticated=${isAuthenticated}`);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated, loading }}>
      {children}
    </AuthContext.Provider>
  );
}; 