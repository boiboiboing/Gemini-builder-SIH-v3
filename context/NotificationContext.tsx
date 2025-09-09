
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useApi } from '../services/api';
import { useAuth } from './AuthContext';
import { Report } from '../types';
import NotificationPopup from '../components/NotificationPopup';

interface NotificationContextType {
  addNotification: (message: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<{ id: number; message: string }[]>([]);
  const { user } = useAuth();
  const api = useApi();

  useEffect(() => {
    if (!user || user.role !== 'citizen') return;

    const unsubscribe = api.subscribeToNotifications((payload: { type: string, report: Report }) => {
        if (payload.type === 'status_update' && payload.report.citizen_id === user.id) {
            const message = `Status of your report #${payload.report.id.slice(-6)} has been updated to "${payload.report.status.replace('_', ' ')}".`;
            addNotification(message);
        }
    });

    return () => unsubscribe();

  }, [api, user]);

  const addNotification = useCallback((message: string) => {
    const newNotification = { id: Date.now(), message };
    setNotifications(prev => [...prev, newNotification]);
  }, []);
  
  const removeNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ addNotification }}>
      {children}
      <div className="fixed top-4 right-4 z-[100] space-y-2">
        {notifications.map(n => (
          <NotificationPopup key={n.id} message={n.message} onClose={() => removeNotification(n.id)} />
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
