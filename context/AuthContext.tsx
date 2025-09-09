
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { User, Role } from '../types';
import { useApi } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (identity: string, role: Role) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const api = useApi();

  useEffect(() => {
    // Simulate checking for a logged-in user session
    try {
      const storedUser = localStorage.getItem('authUser');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        if (parsedUser.role === Role.CITIZEN) {
           api.actions.processQueuedReports(parsedUser);
        }
      }
    } catch (error) {
      console.error("Failed to parse auth user from localStorage", error);
    } finally {
        setLoading(false);
    }
  }, [api.actions]);
  
  // When online status changes, try to process queue
  useEffect(() => {
    if (api.online && user && user.role === Role.CITIZEN) {
        api.actions.processQueuedReports(user);
    }
  }, [api.online, user, api.actions]);

  const login = useCallback(async (identity: string, role: Role) => {
    setLoading(true);
    await new Promise(res => setTimeout(res, 500));
    
    const foundUser = api.actions.findUser(identity, role);

    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('authUser', JSON.stringify(foundUser));
      if(foundUser.role === Role.CITIZEN) {
        api.actions.processQueuedReports(foundUser);
      }
    } else {
        setLoading(false);
        throw new Error('User not found');
    }
    setLoading(false);
  }, [api.actions]);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('authUser');
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
