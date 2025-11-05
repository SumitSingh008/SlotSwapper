
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { mockLogin, mockSignup, getUserFromToken } from '../services/mockApi';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string) => Promise<void>;
  signup: (name: string, email: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('authToken'));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (token) {
      const currentUser = getUserFromToken(token);
      if (currentUser) {
        setUser(currentUser);
      } else {
        localStorage.removeItem('authToken');
        setToken(null);
      }
    }
    setLoading(false);
  }, [token]);
  
  const login = useCallback(async (email: string) => {
    const response = await mockLogin(email);
    if (response) {
      setUser(response.user);
      setToken(response.token);
      localStorage.setItem('authToken', response.token);
    } else {
      throw new Error('Invalid credentials');
    }
  }, []);

  const signup = useCallback(async (name: string, email: string) => {
      const response = await mockSignup(name, email);
      if (response) {
          setUser(response.user);
          setToken(response.token);
          localStorage.setItem('authToken', response.token);
      }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('authToken');
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="w-16 h-16 border-4 border-blue-500 border-dashed rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
