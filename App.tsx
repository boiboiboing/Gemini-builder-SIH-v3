
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ApiProvider } from './services/api'; 
import CitizenWrapper from './views/citizen/CitizenWrapper';
import AdminWrapper from './views/admin/AdminWrapper';
import StaffWrapper from './views/staff/StaffWrapper';
import Login from './views/Login';

const AppContent: React.FC = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="flex items-center justify-center h-screen bg-jharkhand-neutral"><div className="w-16 h-16 border-4 border-jharkhand-green border-dashed rounded-full animate-spin"></div></div>;
    }

    const getHomeRedirect = () => {
        if (!user) return '/login';
        switch (user.role) {
            case 'citizen': return '/citizen';
            case 'admin': return '/admin';
            case 'staff': return '/staff';
            default: return '/login';
        }
    }

    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/citizen/*" element={user && user.role === 'citizen' ? <CitizenWrapper /> : <Navigate to="/login" replace />} />
            <Route path="/admin/*" element={user && user.role === 'admin' ? <AdminWrapper /> : <Navigate to="/login" replace />} />
            <Route path="/staff/*" element={user && user.role === 'staff' ? <StaffWrapper /> : <Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to={getHomeRedirect()} replace />} />
        </Routes>
    );
};

const App: React.FC = () => {
  return (
    <ApiProvider>
        <AuthProvider>
            <NotificationProvider>
                <HashRouter>
                    <AppContent />
                </HashRouter>
            </NotificationProvider>
        </AuthProvider>
    </ApiProvider>
  );
};

export default App;